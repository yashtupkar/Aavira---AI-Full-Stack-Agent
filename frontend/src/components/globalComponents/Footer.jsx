import React from "react";
import { Twitter, Linkedin, Mail, Github } from "lucide-react";
import { Link } from "react-router-dom";
import Logo from "../globalComponents/Logo";
import BRAND from "../../config/brand";

const Footer = () => {
  return (
    <footer className="bg-zinc-950 text-zinc-100 pt-14 px-4 md:px-10 border-t border-zinc-800/80">
      <div className="container mx-auto px-6 md:px-20">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-10">
          {/* Logo and Social Links */}
          <div className="col-span-2 flex flex-col items-center md:items-start justify-between">
            <div>
              <div className="flex flex-col md:flex-row items-center justify-center md:justify-start gap-2.5 mb-4 md:mb-5">
                <Logo width={8} height={8} />
                <span className="text-2xl font-semibold tracking-tight text-white lowercase">
                  {BRAND.name}
                </span>
              </div>
              <p className="text-sm text-center md:text-start text-zinc-400 mb-6 max-w-md leading-relaxed">
                {BRAND.description}
              </p>
            </div>
            <div className="flex gap-3 mb-6 md:mb-0">
              <a
                href="https://www.linkedin.com/company/devplexai/"
                className="p-2 rounded-lg border border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-white hover:border-zinc-700 transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin size={18} />
              </a>
              <a
                href={`mailto:${BRAND.supportEmail}`}
                className="p-2 rounded-lg border border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-white hover:border-zinc-700 transition-colors"
                aria-label="Email"
              >
                <Mail size={18} />
              </a>
            </div>
          </div>

          <div className="md:ml-8">
            <h3 className="text-lg font-semibold mb-2 relative text-gray-900 dark:text-white">
              Product
            </h3>
            <ul className="space-y-3">
              {[
                { label: "Home", link: "/" },
                { label: "Pricing", link: "/pricing" },
                { label: "Students", link: "/students" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.link}
                    className="text-gray-500 hover:text-indigo-500 dark:text-zinc-500 dark:hover:text-indigo-400 text-sm md:text-base transition-colors duration-300 flex items-center gap-2 group"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:ml-8">
            <h3 className="text-lg font-semibold mb-2 relative text-gray-900 dark:text-white">
              Company
            </h3>
            <ul className="space-y-3">
              {[
                { label: "About", link: "/about" },
                { label: "FAQ", link: "/faq" },
                { label: "Contact", link: "/contact" },

                { label: "Careers", link: "/careers" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.link}
                    className="text-gray-500 hover:text-indigo-500 dark:text-zinc-500 dark:hover:text-indigo-400 text-sm md:text-base transition-colors duration-300 flex items-center gap-2 group"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h3 className="text-lg font-semibold mb-2 relative text-gray-900 dark:text-white">
              Legal
            </h3>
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
                    className="text-gray-500 hover:text-indigo-500 dark:text-zinc-500 dark:hover:text-indigo-400 text-sm md:text-base transition-colors duration-300 flex items-center gap-2 group"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Copyright Section */}
        <div className="border-t border-zinc-800/80 py-6 text-center md:text-left text-zinc-500 text-xs flex flex-col md:flex-row justify-between items-center">
          <div>
            &copy; {new Date().getFullYear()} {BRAND.name}. All rights reserved.
          </div>
          <div className="mt-2 md:mt-0 text-zinc-500">
            Built for modern software teams
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
