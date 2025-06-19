// import React from "react";
// import Navbar from "../components/globalComponents/Navbar";
// import Footer from "../components/globalComponents/Footer";
// import Layout from "../layout/layout";

// const PrivacyPolicy = () => {
//   return (
//     <Layout>
//       <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black text-white flex flex-col items-center justify-center px-4 py-6 md:py-16">
//         <div className="max-w-3xl ">
//           <h1 className="text-4xl md:text-5xl  font-bold mb-4 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
//             Privacy Policy
//           </h1>
//           <p className="text-gray-400 mb-6">Last Updated: 1 April 2025</p>

//           <section className="mb-8">
//             <h2 className="text-2xl font-semibold mb-2">Introduction</h2>
//             <p className="text-gray-300 ml-4">
//               Welcome to Devplex AI. Your privacy is important to us, and we are
//               committed to protecting your personal data. This Privacy Policy
//               explains how we collect, use, and safeguard your information when
//               you use our platform.
//             </p>
//           </section>

//           <section className="mb-8">
//             <h2 className="text-2xl font-semibold mb-2">
//               Information We Collect
//             </h2>
//             <h3 className="text-xl font-medium mt-4">Personal Information</h3>
//             <ul className="list-disc list-inside text-gray-300 ml-4">
//               <li>
//                 Name, email address, and contact details when you register or
//                 subscribe.
//               </li>
//               <li>
//                 Payment information for subscription services (handled securely
//                 by third-party payment processors).
//               </li>
//             </ul>
//           </section>

//           <section className="mb-8">
//             <h2 className="text-2xl font-semibold mb-2">
//               How We Use Your Information
//             </h2>
//             <ul className="list-disc list-inside text-gray-300 ml-4">
//               <li>Provide, improve, and optimize Devplex AI services.</li>
//               <li>
//                 Personalize user experience and recommend relevant features.
//               </li>
//               <li>Process transactions and manage subscriptions.</li>
//             </ul>
//           </section>

//           <section className="mb-8">
//             <h2 className="text-2xl font-semibold mb-2">Contact Us</h2>
//             <p className="text-gray-300 ml-4">
//               If you have any questions about this Privacy Policy, please
//               contact us at{" "}
//               <a
//                 href="mailto:devplexai@yahoo.com"
//                 className="text-blue-400 hover:underline"
//               >
//                 devplexai@yahoo.com
//               </a>
//               .
//             </p>
//           </section>
//         </div>
//       </div>
//       <Footer />
//     </Layout>
//   );
// };

// export default PrivacyPolicy;
import React from "react";
import Layout from "../layout/layout";
import Footer from "../components/globalComponents/Footer";

const PrivacyPolicy = () => {
  return (
    <Layout>
      <div className="min-h-screen bg-white dark:bg-gradient-to-b dark:from-gray-900 dark:to-black text-gray-800 dark:text-white">
        <div className="container mx-auto px-4 py-8 md:py-16 max-w-4xl">
          {/* Header */}
          <header className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent">
              Privacy Policy
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-8">Last Updated: 1 April 2025</p>
          </header>

          {/* Policy Sections */}
          <div className="space-y-8">
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">Introduction</h2>
              <p className="text-gray-600 dark:text-gray-300 pl-4">
                Welcome to Devplex AI. Your privacy is important to us, and we are
                committed to protecting your personal data. This Privacy Policy
                explains how we collect, use, and safeguard your information when
                you use our platform.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                Information We Collect
              </h2>
              <h3 className="text-xl font-medium mt-4 mb-2 text-gray-800 dark:text-gray-200">Personal Information</h3>
              <ul className="list-disc list-inside space-y-2 pl-4">
                <li className="text-gray-600 dark:text-gray-300">
                  Name, email address, and contact details when you register or
                  subscribe.
                </li>
                <li className="text-gray-600 dark:text-gray-300">
                  Payment information for subscription services (handled securely
                  by third-party payment processors).
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                How We Use Your Information
              </h2>
              <ul className="list-disc list-inside space-y-2 pl-4">
                <li className="text-gray-600 dark:text-gray-300">
                  Provide, improve, and optimize Devplex AI services.
                </li>
                <li className="text-gray-600 dark:text-gray-300">
                  Personalize user experience and recommend relevant features.
                </li>
                <li className="text-gray-600 dark:text-gray-300">
                  Process transactions and manage subscriptions.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">Contact Us</h2>
              <p className="text-gray-600 dark:text-gray-300 pl-4">
                If you have any questions about this Privacy Policy, please
                contact us at{" "}
                <a
                  href="mailto:devplexai@yahoo.com"
                  className="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  devplexai@yahoo.com
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </div>
      <Footer />
      
    </Layout>
  );
};

export default PrivacyPolicy;