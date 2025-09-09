// import React from "react";
// import Navbar from "../components/globalComponents/Navbar";
// import Footer from "../components/globalComponents/Footer";
// import Layout from "../layout/layout";

// function ReportAbuse() {
//   return (
//     <Layout>
//       <div className="min-h-screen  bg-gradient-to-b from-gray-900 to-black text-white flex flex-col items-center justify-center px-4 py-6 md:py-16">
//         <h1 className="text-4xl md:text-5xl  font-bold mb-4 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
//           Report Abuse
//         </h1>
//         <p className="text-sm md:text-lg text-gray-300 text-center max-w-2xl mb-4">
//           Your safety is important to Devplex. If you encounter any abuse,
//           security concerns, or violations, please report them to us at{" "}
//         </p>{" "}
//         <a
//           href="mailto:devplexai@yahoo.com"
//           className="underline  text-3xl sm:text-4xl md:text-6xl  font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent mb-10 hover:text-white transition-colors"
//         >
//           devplexai@yahoo.com
//         </a>
//         <h2 className="text-2xl text-gray-500 font-bold mb-8">
//           Our Commitment
//         </h2>
//         <div className="grid grid-cols-1 md:grid-cols-3 px-4 gap-4 md:gap-12 max-w-6xl">
//           <div className="flex flex-col items-center text-center bg-[#12141F] p-6 md:p-10 rounded-xl border border-white/10">
//             <h3 className="text-2xl font-semibold mb-4">Security First</h3>
//             <p className="text-gray-400">
//               Your security and privacy are our top priorities. All reports are
//               handled confidentially.
//             </p>
//           </div>

//           <div className="flex flex-col items-center text-center bg-[#12141F] p-6 md:p-10 rounded-xl border border-white/10">
//             <h3 className="text-2xl font-semibold mb-4">
//               Responsible Disclosure
//             </h3>
//             <p className="text-gray-400">
//               We follow responsible disclosure practices and appreciate your
//               help in keeping Lovable secure.
//             </p>
//           </div>

//           <div className="flex flex-col items-center text-center bg-[#12141F] p-6 md:p-10 rounded-xl border border-white/10">
//             <h3 className="text-2xl font-semibold mb-4">Zero Tolerance</h3>
//             <p className="text-gray-400">
//               We maintain a zero-tolerance policy for abuse and take immediate
//               action when verified.
//             </p>
//           </div>
//         </div>
//       </div>
//       <Footer />
//     </Layout>
//   );
// }

// export default ReportAbuse;

import React from "react";
import Layout from "../layout/layout";
import Footer from "../components/globalComponents/Footer";
import { Helmet } from "react-helmet";

function ReportAbuse() {
  return (
    <Layout>
      <Helmet>
        <title>Report Abuse - Devplex</title>
      </Helmet>
      <div className="min-h-screen bg-white dark:bg-gradient-to-b dark:from-gray-900 dark:to-black text-gray-800 dark:text-white flex flex-col items-center justify-center px-4 py-6 md:py-16">
        <div className="text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent">
            Report Abuse
          </h1>
          <p className="text-sm md:text-lg text-gray-600 dark:text-gray-300 text-center max-w-2xl mb-6">
            Your safety is important to Devplex. If you encounter any abuse,
            security concerns, or violations, please report them to us at
          </p>
          <a
            href="mailto:devplexai@yahoo.com"
            className="underline text-3xl sm:text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent mb-10 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            support.devplexai@yahoo.com
          </a>
        </div>

        <h2 className="text-2xl text-gray-500 dark:text-gray-400 font-bold mt-8 mb-8">
          Our Commitment
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 px-4 gap-4 md:gap-8 max-w-6xl">
          <div className="flex flex-col items-center text-center bg-gray-100 dark:bg-[#12141F] p-6 md:p-8 rounded-xl border border-gray-200 dark:border-white/10">
            <h3 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">
              Security First
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Your security and privacy are our top priorities. All reports are
              handled confidentially.
            </p>
          </div>

          <div className="flex flex-col items-center text-center bg-gray-100 dark:bg-[#12141F] p-6 md:p-8 rounded-xl border border-gray-200 dark:border-white/10">
            <h3 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">
              Responsible Disclosure
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              We follow responsible disclosure practices and appreciate your
              help in keeping Devplex secure.
            </p>
          </div>

          <div className="flex flex-col items-center text-center bg-gray-100 dark:bg-[#12141F] p-6 md:p-8 rounded-xl border border-gray-200 dark:border-white/10">
            <h3 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">
              Zero Tolerance
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              We maintain a zero-tolerance policy for abuse and take immediate
              action when verified.
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </Layout>
  );
}

export default ReportAbuse;