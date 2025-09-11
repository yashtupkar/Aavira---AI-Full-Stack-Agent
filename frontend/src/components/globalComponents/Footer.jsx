// import React from "react";
// import { Twitter, Linkedin, Mail, Github } from "lucide-react";
// import { Link } from "react-router-dom";

// const Footer = () => {
//   return (
//     <footer className="bg-gradient-to-b from-gray-900 to-black text-white pt-12 px-4 md:px-10 border-t border-indigo-500/30">
//       <div className="container mx-auto px-6 md:px-20">
//         <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
//           {/* Logo and Social Links */}
//           <div className="col-span-2 flex flex-col items-center md:items-start justify-between">
//             <div>
//               <div className="flex flex-col md:flex-row items-center justify-center md:justify-start gap-1 mb-4 md:mb-6">
//                 <img
//                   src="/assets/logo.png"
//                   alt="Devplex AI Logo"
//                   className="h-10 w-auto drop-shadow-lg"
//                 />
//                 <span className="text-lg text-white">Devplex</span>
//               </div>
//               <p className="text-md text-center md:text-start text-gray-300 mb-6 max-w-md">
//                 Build AI-powered websites effortlessly with cutting-edge
//                 technology that transforms your vision into reality.
//               </p>
//             </div>
//             <div className="flex gap-4 mb-6 md:mb-0">
//               <a
//                 href="https://www.linkedin.com/company/devplexai/"
//                 className="text-gray-300 hover:text-indigo-400 transition-colors duration-300"
//                 aria-label="LinkedIn"
//               >
//                 <Linkedin size={22} />
//               </a>
//               <a
//                 href="mailto:devplexai@yahoo.com"
//                 className="text-gray-300 hover:text-indigo-400 transition-colors duration-300"
//                 aria-label="Email"
//               >
//                 <Mail size={22} />
//               </a>
//             </div>
//           </div>

//           {/* Company Links */}
//           <div className="md:ml-8">
//             <h3 className="text-lg font-semibold mb-6 relative after:content-[''] after:absolute after:w-20 after:rounded-full after:h-1 after:bg-indigo-500 after:-bottom-2 after:left-0">
//               Company
//             </h3>
//             <ul className="space-y-3">
//               {[
//                 { label: "Home", link: "/" },
//                 { label: "About", link: "/about" },
//                 { label: "Pricing", link: "/pricing" },
//                 ,
//               ].map((item) => (
//                 <li key={item.label}>
//                   <Link
//                     to={item.link}
//                     className="text-gray-300 hover:text-indigo-400 text-sm md:text-base transition-colors duration-300 flex items-center gap-2 group"
//                   >
//                     <span className="opacity-0 group-hover:opacity-100 transition-opacity">
//                       ›
//                     </span>
//                     {item.label}
//                   </Link>
//                 </li>
//               ))}
//             </ul>
//           </div>

//           {/* Legal Links */}
//           <div>
//             <h3 className="text-lg font-semibold mb-6 relative after:content-[''] after:absolute after:w-12 after:h-1 after:rounded-full after:bg-indigo-500 after:-bottom-2 after:left-0">
//               Legal
//             </h3>
//             <ul className="space-y-3">
//               {[
//                 { label: "Privacy Policy", link: "/privacy-policy" },
//                 { label: "Terms & Conditions", link: "/terms-conditions" },
//                 { label: "Report Abuse", link: "/report-abuse" },
//                 { label: "Security", link: "/security" },
//               ].map((item) => (
//                 <li key={item.label}>
//                   <Link
//                     to={item.link}
//                     className="text-gray-300 hover:text-indigo-400 text-sm md:text-base transition-colors duration-300 flex items-center gap-2 group"
//                   >
//                     <span className="opacity-0 group-hover:opacity-100 transition-opacity">
//                       ›
//                     </span>
//                     {item.label}
//                   </Link>
//                 </li>
//               ))}
//             </ul>
//           </div>
//         </div>

    
//         {/* Copyright Section */}
//         <div className="border-t border-gray-800 py-6 text-center md:text-left text-gray-400 text-sm flex flex-col md:flex-row justify-between items-center">
//           <div>
//             &copy; {new Date().getFullYear()} Devplex. All rights reserved.
//           </div>
//           <div className="mt-2 md:mt-0">
//             Made with <span className="text-red-500">♥</span> for developers
//             worldwide
//           </div>
//         </div>
//       </div>
//     </footer>
//   );
// };

// export default Footer;
import React from "react";
import { Twitter, Linkedin, Mail, Github } from "lucide-react";
import { Link } from "react-router-dom";
import Logo from "../globalComponents/Logo";

const Footer = () => {
  return (
    <footer className="bg-gradient-to-b from-gray-100 to-white dark:from-gray-900 dark:to-black text-gray-800 dark:text-white pt-12 px-4 md:px-10 border-t border-indigo-400/30 dark:border-indigo-500/30">
      <div className="container mx-auto px-6 md:px-20">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-10">
          {/* Logo and Social Links */}
          <div className="col-span-2 flex flex-col items-center md:items-start justify-between">
            <div>
              <div className="flex flex-col md:flex-row items-center justify-center md:justify-start gap-2 mb-4 md:mb-6">
                <Logo />
                <span className="text-4xl text-gray-900 font-bold dark:text-white">
                  Devplex
                </span>
              </div>
              <p className="text-md text-center md:text-start text-gray-600 dark:text-gray-300 mb-6 max-w-md">
                Build AI-powered websites effortlessly with cutting-edge
                technology that transforms your vision into reality.
              </p>
            </div>
            <div className="flex gap-4 mb-6 md:mb-0">
              <a
                href="https://www.linkedin.com/company/devplexai/"
                className="text-gray-500 hover:text-indigo-500 dark:text-gray-300 dark:hover:text-indigo-400 transition-colors duration-300"
                aria-label="LinkedIn"
              >
                <Linkedin size={22} />
              </a>
              <a
                href="mailto:devplexai@yahoo.com"
                className="text-gray-500 hover:text-indigo-500 dark:text-gray-300 dark:hover:text-indigo-400 transition-colors duration-300"
                aria-label="Email"
              >
                <Mail size={22} />
              </a>
            </div>
          </div>

     
          <div className="md:ml-8">
            <h3 className="text-lg font-semibold mb-2 relative ">Product</h3>
            <ul className="space-y-3">
              {[
                { label: "Home", link: "/" },
                { label: "Pricing", link: "/pricing" },
                { label: "FAQ", link: "/faq" },
                { label: "Contact", link: "/contact" },
                { label: "Students", link: "/contact" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.link}
                    className="text-gray-500 hover:text-indigo-500 dark:text-gray-500 dark:hover:text-indigo-400 text-sm md:text-base transition-colors duration-300 flex items-center gap-2 group"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:ml-8">
            <h3 className="text-lg font-semibold mb-2 relative ">Company</h3>
            <ul className="space-y-3">
              {[
              
                { label: "About", link: "/about" },
               
                { label: "Careers", link: "/careers" },
              
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.link}
                    className="text-gray-500 hover:text-indigo-500 dark:text-gray-500 dark:hover:text-indigo-400 text-sm md:text-base transition-colors duration-300 flex items-center gap-2 group"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h3 className="text-lg font-semibold mb-2 relative ">Legal</h3>
            <ul className="space-y-3">
              {[
                { label: "Privacy Policy", link: "/privacy-policy" },
                { label: "Terms & Conditions", link: "/terms-conditions" },
                { label: "Report Abuse", link: "/report-abuse" },
                { label: "Security", link: "/security" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.link}
                    className="text-gray-500 hover:text-indigo-500 dark:text-gray-500 dark:hover:text-indigo-400 text-sm md:text-base transition-colors duration-300 flex items-center gap-2 group"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Copyright Section */}
        <div className="border-t border-gray-200 dark:border-gray-800 py-6 text-center md:text-left text-gray-500 dark:text-gray-400 text-sm flex flex-col md:flex-row justify-between items-center">
          <div>
            &copy; {new Date().getFullYear()} Devplex. All rights reserved.
          </div>
          <div className="mt-2 md:mt-0">
            Made with <span className="text-red-500">♥</span> for developers
            worldwide
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;