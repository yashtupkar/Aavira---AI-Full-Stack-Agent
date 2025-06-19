// import React from "react";
// import Navbar from "../components/globalComponents/Navbar";
// import Footer from "../components/globalComponents/Footer";
// import Layout from "../layout/layout";

// const TermsConditions = () => {
//   return (
//     <Layout>
//       <div className="min-h-screen  bg-gradient-to-b from-gray-900 to-black text-white flex flex-col items-center justify-center px-4 py-6 md:py-16">
//         <div className="max-w-3xl mx-auto ">
//           <h1 className="text-4xl md:text-5xl  font-bold mb-4 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
//             Terms & Conditions
//           </h1>
//           <p className="text-gray-300 mb-10">Last Updated: 1 April 2025</p>

//           <section className="mb-8 text-left">
//             <h2 className="text-2xl font-semibold mb-2">Acceptance of Terms</h2>
//             <p className="text-gray-300 ml-4">
//               By accessing and using Devplex AI, you acknowledge that you have
//               read, understood, and agree to be bound by these Terms &
//               Conditions.
//             </p>
//           </section>

//           <section className="mb-8 text-left">
//             <h2 className="text-2xl font-semibold mb-2">
//               Use of AI-Generated Content
//             </h2>
//             <p className="text-gray-300 ml-4">
//               You may use AI-generated content for personal, commercial, or
//               business purposes, but you are responsible for ensuring compliance
//               with applicable laws.
//             </p>
//             <p className="text-gray-300 ml-4">
//               Devplex AI does not guarantee the accuracy, originality, or
//               legality of the generated content.
//             </p>
//           </section>

//           <section className="mb-8 text-left">
//             <h2 className="text-2xl font-semibold mb-2">
//               Intellectual Property
//             </h2>
//             <p className="text-gray-300 ml-4">
//               All AI-generated content belongs to the user, but Devplex AI
//               retains the right to use anonymized outputs to improve model
//               performance.
//             </p>
//           </section>

//           <section className="mb-8 text-left">
//             <h2 className="text-2xl font-semibold mb-2">
//               Limitation of Liability
//             </h2>
//             <p className="text-gray-300 ml-4">
//               Devplex AI is not responsible for any damages, losses, or
//               liabilities resulting from the use of its content. We do not
//               provide warranties regarding quality, accuracy, or reliability.
//             </p>
//           </section>

//           <section className="mb-8 text-left">
//             <h2 className="text-2xl font-semibold mb-2">
//               Content Moderation & Compliance
//             </h2>
//             <p className="text-gray-300 ml-4">
//               Devplex AI reserves the right to suspend or terminate accounts
//               that violate these terms. Automated and manual moderation
//               techniques may be used.
//             </p>
//           </section>

//           <section className="mb-8 text-left">
//             <h2 className="text-2xl font-semibold mb-2">
//               Payments & Subscription
//             </h2>
//             <p className="text-gray-300 ml-4">
//               Users must adhere to the pricing and payment terms outlined on our
//               platform. Subscription fees are non-refundable unless explicitly
//               stated.
//             </p>
//           </section>

//           <section className="mb-8 text-left">
//             <h2 className="text-2xl font-semibold mb-2">Updates to Terms</h2>
//             <p className="text-gray-300 ml-4">
//               We reserve the right to update these Terms & Conditions at any
//               time. Continued use of Devplex AI constitutes acceptance of the
//               revised terms.
//             </p>
//           </section>

//           <section className="mb-8 text-left">
//             <h2 className="text-2xl font-semibold mb-2">Contact Information</h2>
//             <p className="text-gray-300 ml-4">
//               For any questions or concerns, please contact us at{" "}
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

// export default TermsConditions;
import React from "react";
import Layout from "../layout/layout";
import Footer from "../components/globalComponents/Footer";

const TermsConditions = () => {
  return (
    <Layout>
      <div className="min-h-screen bg-white dark:bg-gradient-to-b dark:from-gray-900 dark:to-black text-gray-800 dark:text-white">
        <div className="container mx-auto px-4 py-8 md:py-16 max-w-4xl">
          {/* Header */}
          <header className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent">
              Terms & Conditions
            </h1>
            <p className="text-gray-600 dark:text-gray-400">Last Updated: 1 April 2025</p>
          </header>

          {/* Terms Sections */}
          <div className="space-y-8">
            <section className="text-left">
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">Acceptance of Terms</h2>
              <p className="text-gray-600 dark:text-gray-300 pl-4">
                By accessing and using Devplex AI, you acknowledge that you have
                read, understood, and agree to be bound by these Terms &
                Conditions.
              </p>
            </section>

            <section className="text-left">
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                Use of AI-Generated Content
              </h2>
              <div className="space-y-2 pl-4">
                <p className="text-gray-600 dark:text-gray-300">
                  You may use AI-generated content for personal, commercial, or
                  business purposes, but you are responsible for ensuring compliance
                  with applicable laws.
                </p>
                <p className="text-gray-600 dark:text-gray-300">
                  Devplex AI does not guarantee the accuracy, originality, or
                  legality of the generated content.
                </p>
              </div>
            </section>

            <section className="text-left">
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                Intellectual Property
              </h2>
              <p className="text-gray-600 dark:text-gray-300 pl-4">
                All AI-generated content belongs to the user, but Devplex AI
                retains the right to use anonymized outputs to improve model
                performance.
              </p>
            </section>

            <section className="text-left">
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                Limitation of Liability
              </h2>
              <p className="text-gray-600 dark:text-gray-300 pl-4">
                Devplex AI is not responsible for any damages, losses, or
                liabilities resulting from the use of its content. We do not
                provide warranties regarding quality, accuracy, or reliability.
              </p>
            </section>

            <section className="text-left">
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                Content Moderation & Compliance
              </h2>
              <p className="text-gray-600 dark:text-gray-300 pl-4">
                Devplex AI reserves the right to suspend or terminate accounts
                that violate these terms. Automated and manual moderation
                techniques may be used.
              </p>
            </section>

            <section className="text-left">
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                Payments & Subscription
              </h2>
              <p className="text-gray-600 dark:text-gray-300 pl-4">
                Users must adhere to the pricing and payment terms outlined on our
                platform. Subscription fees are non-refundable unless explicitly
                stated.
              </p>
            </section>

            <section className="text-left">
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">Updates to Terms</h2>
              <p className="text-gray-600 dark:text-gray-300 pl-4">
                We reserve the right to update these Terms & Conditions at any
                time. Continued use of Devplex AI constitutes acceptance of the
                revised terms.
              </p>
            </section>

            <section className="text-left">
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">Contact Information</h2>
              <p className="text-gray-600 dark:text-gray-300 pl-4">
                For any questions or concerns, please contact us at{" "}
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

export default TermsConditions;