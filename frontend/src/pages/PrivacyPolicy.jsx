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
          {/* Header - Aligned to start */}
          <header className="mb-8 text-left">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent">
              Privacy Policy - Devplex 
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              Effective Date: 29 Aug 2025
            </p>
            <p className="text-gray-600 dark:text-gray-300">
              At Devplex AI, we are committed to protecting your privacy and
              ensuring that your personal information is handled responsibly and
              transparently. This Privacy Policy explains how we collect, use,
              store, and protect your information when you use our website,
              platform, or services.
            </p>
            <p className="text-gray-600 dark:text-gray-300 mt-4">
              By using Devplex AI's platform, you agree to the terms outlined
              below.
            </p>
          </header>

          {/* Policy Sections */}
          <div className="space-y-8">
            {/* Information We Collect */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                1. Information We Collect
              </h2>
              <h3 className="text-xl font-medium mb-2 text-gray-800 dark:text-gray-200">
                Personal Information You Provide
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                When you sign up or interact with our platform, we collect
                information you voluntarily share with us, including:
              </p>
              <ul className="list-disc list-inside space-y-2 pl-6 text-gray-600 dark:text-gray-300 mb-6">
                <li>Name</li>
                <li>Email address</li>
                <li>Phone number</li>
                <li>College or organization name</li>
                <li>Payment details (for paid subscriptions)</li>
                <li>
                  Profile information you add (projects, usage preferences,
                  etc.)
                </li>
              </ul>

              <h3 className="text-xl font-medium mb-2 text-gray-800 dark:text-gray-200">
                Automatically Collected Information
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                We also collect data automatically to improve the experience,
                such as:
              </p>
              <ul className="list-disc list-inside space-y-2 pl-6 text-gray-600 dark:text-gray-300 mb-6">
                <li>IP address</li>
                <li>Device information (type, operating system, browser)</li>
                <li>Usage data (pages visited, features used, timestamps)</li>
                <li>Cookies and tracking technologies</li>
              </ul>

              <h3 className="text-xl font-medium mb-2 text-gray-800 dark:text-gray-200">
                Third-Party Integrations
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                If you connect your account to third-party services (like
                payment gateways, cloud storage, or CRM systems), we may receive
                additional data necessary to provide the integration.
              </p>
            </section>

            {/* How We Use Information */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                2. How We Use Your Information
              </h2>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                We use the data we collect to:
              </p>
              <ul className="list-disc list-inside space-y-2 pl-6 text-gray-600 dark:text-gray-300">
                <li>
                  Provide and maintain the Devplex AI platform and its services
                </li>
                <li>Authenticate users and secure accounts</li>
                <li>
                  Personalize your experience by suggesting relevant tools or
                  projects
                </li>
                <li>Process payments and subscriptions</li>
                <li>
                  Send important notifications, updates, and support information
                </li>
                <li>
                  Improve and optimize the platform based on usage patterns
                </li>
                <li>
                  Conduct surveys, feedback, and user research to enhance our
                  offerings
                </li>
                <li>
                  Comply with legal requirements and prevent fraud or abuse
                </li>
              </ul>
              <p className="text-gray-600 dark:text-gray-300 mt-4">
                We do not sell your personal information to third parties.
              </p>
            </section>

            {/* Cookies */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                3. Cookies and Tracking Technologies
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Devplex AI uses cookies and similar tracking technologies to
                enhance functionality and improve your experience. Cookies help:
              </p>
              <ul className="list-disc list-inside space-y-2 pl-6 text-gray-600 dark:text-gray-300 mt-4">
                <li>Keep you logged in</li>
                <li>Remember your preferences</li>
                <li>Track usage for analytics</li>
              </ul>
              <p className="text-gray-600 dark:text-gray-300 mt-4">
                You can control cookies via your browser settings, but disabling
                cookies may limit certain features.
              </p>
            </section>

            {/* Data Sharing */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                4. Data Sharing and Disclosure
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                We do not share your personal data with third parties except:
              </p>
              <ul className="list-disc list-inside space-y-2 pl-6 text-gray-600 dark:text-gray-300 mt-4">
                <li>
                  With trusted service providers who help us run the platform
                  (e.g., cloud services, payment processors)
                </li>
                <li>If required by law or in response to legal requests</li>
                <li>
                  To protect against fraud, abuse, or threats to user safety
                </li>
                <li>
                  In case of business transfers such as mergers or acquisitions
                  — users will be informed if this happens
                </li>
              </ul>
            </section>

            {/* Data Security */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                5. Data Security
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                We implement industry-standard security measures to protect your
                information, including:
              </p>
              <ul className="list-disc list-inside space-y-2 pl-6 text-gray-600 dark:text-gray-300 mt-4">
                <li>Encryption of sensitive data in transit and at rest</li>
                <li>Secure servers and access control protocols</li>
                <li>Regular monitoring for suspicious activity</li>
              </ul>
              <p className="text-gray-600 dark:text-gray-300 mt-4">
                However, no system is completely secure, so we encourage you to
                use strong passwords and notify us of any suspicious activity.
              </p>
            </section>

            {/* Data Retention */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                6. Data Retention
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                We retain personal information as long as necessary to provide
                services or fulfill contractual obligations unless you request
                deletion. Usage data may be anonymized and used for analytics
                even after account closure.
              </p>
            </section>

            {/* Your Rights */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                7. Your Rights
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                You have the right to:
              </p>
              <ul className="list-disc list-inside space-y-2 pl-6 text-gray-600 dark:text-gray-300 mt-4">
                <li>Access your personal data</li>
                <li>Correct or update information</li>
                <li>Delete your account and personal information</li>
                <li>Withdraw consent for certain types of data processing</li>
                <li>Request data portability, where applicable</li>
              </ul>
              <p className="text-gray-600 dark:text-gray-300 mt-4">
                To exercise these rights, contact us at:{" "}
                <a
                  href="mailto:devplexai@yahoo.com"
                  className="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  support.devplexai@yahoo.com
                </a>
              </p>
            </section>

            {/* Children's Privacy */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                8. Children's Privacy
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Devplex AI is not intended for children under the age of 13. We
                do not knowingly collect data from minors. If you believe we've
                collected data from someone under this age, please contact us
                immediately.
              </p>
            </section>

            {/* Third-Party Links */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                9. Third-Party Links
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Our platform may include links to external websites or services.
                We are not responsible for the privacy practices of third
                parties and encourage you to review their privacy policies.
              </p>
            </section>

            {/* Changes */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                10. Changes to This Privacy Policy
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                We may update this policy periodically to reflect changes in the
                law or our services. We will notify you of material changes
                through the platform or email, and continued use of Devplex AI
                after updates indicates your acceptance of the new terms.
              </p>
            </section>

            {/* Contact Us */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                11. Contact Us
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                If you have any questions, concerns, or requests regarding your
                data or this Privacy Policy, please contact us at:
              </p>
              <p className="text-gray-600 dark:text-gray-300 mt-2">
                📧{" "}
                <a
                  href="mailto:devplexai@yahoo.com"
                  className="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  support.devplexai@yahoo.com
                </a>
              </p>
              <p className="text-gray-600 dark:text-gray-300 mt-6">
                Your privacy matters to us. At Devplex AI, we are committed to
                ensuring that your information is used responsibly, securely,
                and transparently — so you can focus on building, learning, and
                innovating with confidence.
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
