import React from "react";
import Layout from "../layout/layout";
import Footer from "../components/globalComponents/Footer";
import { Helmet } from "react-helmet";

const PrivacyPolicy = () => {
  return (
    <Layout>
      <Helmet>
        <title>Privacy Policy - Devplex</title>
      </Helmet>
      <div className="min-h-screen pt-10 bg-white dark:bg-gradient-to-b dark:from-gray-900 dark:to-black text-gray-800 dark:text-white">
        <div className="container mx-auto px-4 py-8 md:py-16 max-w-4xl">
          {/* Header */}
          <header className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent">
              Privacy Policy – Devplex AI
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              Last Updated: 29 Aug 2025
            </p>
          </header>

          {/* Policy Sections */}
          <div className="space-y-8">
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                Introduction
              </h2>
              <p className="text-gray-600 dark:text-gray-300 pl-4">
                At Devplex AI, your privacy is important to us. This Privacy
                Policy explains how we collect, use, and protect your personal
                information when you use our platform and services.
              </p>
            </section>

            {/* Information We Collect */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                1. Information We Collect
              </h2>
              <ul className="list-disc list-inside space-y-3 pl-4">
                <li className="text-gray-600 dark:text-gray-300">
                  <span className="font-medium">Personal Information:</span>{" "}
                  Name, email address, and contact details when you register or
                  contact us.
                </li>
                <li className="text-gray-600 dark:text-gray-300">
                  <span className="font-medium">Usage Data:</span> IP address,
                  device type, browser type, pages visited, and time spent for
                  analytics and platform improvements.
                </li>
                <li className="text-gray-600 dark:text-gray-300">
                  <span className="font-medium">User Content:</span> Inputs,
                  prompts, files, and data you submit while using our services.
                </li>
              </ul>
            </section>

            {/* How We Use Information */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                2. How We Use Your Information
              </h2>
              <ul className="list-disc list-inside space-y-2 pl-4 text-gray-600 dark:text-gray-300">
                <li>To provide and improve our services and features.</li>
                <li>
                  To personalize your experience and deliver relevant content.
                </li>
                <li>For support, account management, and communication.</li>
                <li>To analyze platform usage and ensure security.</li>
              </ul>
            </section>

            {/* Data Sharing */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                3. Data Sharing
              </h2>
              <p className="text-gray-600 dark:text-gray-300 pl-4">
                We do not sell your personal data. We may share your information
                only:
              </p>
              <ul className="list-disc list-inside space-y-2 pl-8 text-gray-600 dark:text-gray-300">
                <li>
                  With trusted service providers (e.g., hosting, analytics)
                  under strict confidentiality.
                </li>
                <li>
                  To comply with legal obligations or protect Devplex AI’s
                  rights.
                </li>
              </ul>
            </section>

            {/* Data Security */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                4. Data Security
              </h2>
              <p className="text-gray-600 dark:text-gray-300 pl-4">
                We implement strong security practices including encryption,
                secure servers, and access controls to protect your data.
              </p>
            </section>

            {/* Your Rights */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                5. Your Rights
              </h2>
              <p className="text-gray-600 dark:text-gray-300 pl-4">
                You have the right to access, update, or delete your personal
                information. Contact us at{" "}
                <a
                  href="mailto:devplexai@yahoo.com"
                  className="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  devplexai@yahoo.com
                </a>{" "}
                for any data-related requests.
              </p>
            </section>

            {/* Cookies */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                6. Cookies
              </h2>
              <p className="text-gray-600 dark:text-gray-300 pl-4">
                We use cookies and similar technologies to improve user
                experience and gather analytics. You can manage cookie
                preferences in your browser settings.
              </p>
            </section>

            {/* Changes */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                7. Changes to This Policy
              </h2>
              <p className="text-gray-600 dark:text-gray-300 pl-4">
                We may update this Privacy Policy as needed. We’ll notify users
                of significant changes via email or our website.
              </p>
            </section>

            {/* Contact Us */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                Contact Us
              </h2>
              <p className="text-gray-600 dark:text-gray-300 pl-4">
                If you have any questions or concerns, please reach out at:{" "}
                <a
                  href="mailto:devplexai@yahoo.com"
                  className="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  devplexai@yahoo.com
                </a>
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
