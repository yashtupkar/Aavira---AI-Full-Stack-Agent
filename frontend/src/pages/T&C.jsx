import React from "react";
import Layout from "../layout/layout";
import Footer from "../components/globalComponents/Footer";
import { Helmet } from "react-helmet";

const TermsAndConditions = () => {
  return (
    <Layout>
      <Helmet>
        <title>Terms and Conditions - Devplex</title>
      </Helmet>
      <div className="min-h-screen pt-10 bg-white dark:bg-gradient-to-b dark:from-gray-900 dark:to-black text-gray-800 dark:text-white">
        <div className="container mx-auto px-4 py-8 md:py-16 max-w-4xl">
          {/* Header - Aligned to start */}
          <header className="mb-8 text-left">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent">
              Terms and Conditions - Devplex 
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              Effective Date: 29 Aug 2025
            </p>
            <p className="text-gray-600 dark:text-gray-300">
              Welcome to Devplex AI. These Terms and Conditions ("Terms") govern
              your access to and use of the Devplex AI platform, services, and
              tools ("Services"). By signing up, accessing, or using our
              Services, you agree to be bound by these Terms. If you do not
              agree, please do not use the platform.
            </p>
          </header>

          {/* Terms Sections */}
          <div className="space-y-8">
            {/* Acceptance of Terms */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                1. Acceptance of Terms
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                By creating an account or using Devplex AI's platform, you
                acknowledge that you have read, understood, and agree to these
                Terms, as well as our Privacy Policy, which explains how we
                collect, store, and process your personal information.
              </p>
            </section>

            {/* Eligibility */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                2. Eligibility
              </h2>
              <ul className="list-disc list-inside space-y-2 pl-6 text-gray-600 dark:text-gray-300">
                <li>
                  You must be at least 18 years old to use the platform, or have
                  the consent of a parent/guardian if below the required age.
                </li>
                <li>
                  Students, entrepreneurs, startups, SMEs, and enterprises are
                  welcome to use Devplex AI's services within the scope of these
                  Terms.
                </li>
                <li>
                  Users agree not to use the platform for illegal, unethical, or
                  unauthorized activities.
                </li>
              </ul>
            </section>

            {/* Account Registration */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                3. Account Registration
              </h2>
              <ul className="list-disc list-inside space-y-2 pl-6 text-gray-600 dark:text-gray-300">
                <li>
                  You must provide accurate and complete information when
                  registering an account.
                </li>
                <li>
                  You are responsible for maintaining the confidentiality of
                  your account credentials and for all activity under your
                  account.
                </li>
                <li>
                  Notify Devplex AI immediately in case of unauthorized access
                  or security breach.
                </li>
              </ul>
            </section>

            {/* Services Provided */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                4. Services Provided
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Devplex AI offers AI-powered tools that help users create web
                and mobile applications, automations, and workflows without
                extensive coding.
              </p>
              <ul className="list-disc list-inside space-y-2 pl-6 text-gray-600 dark:text-gray-300 mt-4">
                <li>Access may include free, trial, or paid subscriptions.</li>
                <li>Features may vary depending on the plan selected.</li>
                <li>
                  Devplex AI reserves the right to update, enhance, or
                  discontinue features at its discretion.
                </li>
              </ul>
            </section>

            {/* Payment & Subscription */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                5. Payment & Subscription
              </h2>

              <h3 className="text-xl font-medium mb-2 text-gray-800 dark:text-gray-200">
                Plans and Pricing
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Devplex AI offers various subscription plans including:
              </p>
              <ul className="list-disc list-inside space-y-2 pl-6 text-gray-600 dark:text-gray-300 mb-6">
                <li>
                  <span className="font-medium">Free Plan</span> → Limited
                  features for learning and experimentation
                </li>
                <li>
                  <span className="font-medium">Starter Plan</span> → Efficiency
                  features suitable for developers and students.
                </li>
                <li>
                  <span className="font-medium">Business Plan</span> - Advanced
                  features suitable for startups and teams
                </li>
                <li>
                  <span className="font-medium">Enterprise Plan</span> →
                  Tailored solutions for large businesses with custom
                  integrations and support
                </li>
              </ul>

              <h3 className="text-xl font-medium mb-2 text-gray-800 dark:text-gray-200">
                Billing
              </h3>
              <ul className="list-disc list-inside space-y-2 pl-6 text-gray-600 dark:text-gray-300 mb-6">
                <li>
                  All payments are billed in advance based on the subscription
                  cycle (monthly or annual).
                </li>
                <li>
                  You agree to pay all fees and applicable taxes as outlined
                  during signup or invoice delivery.
                </li>
                <li>
                  You must ensure payment information provided is accurate and
                  up-to-date.
                </li>
              </ul>

              <h3 className="text-xl font-medium mb-2 text-gray-800 dark:text-gray-200">
                Renewals
              </h3>
              <ul className="list-disc list-inside space-y-2 pl-6 text-gray-600 dark:text-gray-300">
                <li>
                  Subscriptions automatically renew unless canceled before the
                  renewal date.
                </li>
                <li>
                  You will be notified of renewal charges at least 7 days prior
                  to processing.
                </li>
              </ul>
            </section>

            {/* Refund Policy */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                6. Refund Policy
              </h2>
              <ul className="list-disc list-inside space-y-2 pl-6 text-gray-600 dark:text-gray-300">
                <li>
                  Payments for subscriptions are non-refundable once processed
                  unless otherwise required by applicable law or agreed upon
                  under exceptional circumstances.
                </li>
                <li>
                  We do not provide refunds for unused portions of subscription
                  periods or voluntary cancellations after the payment date.
                </li>
                <li>
                  In case of technical issues or billing errors verified by our
                  support team, partial or full refunds may be considered at
                  Devplex AI's discretion.
                </li>
                <li>
                  Refund requests must be submitted within 14 days of the
                  transaction date through{" "}
                  <a
                    href="mailto:devplexai@yahoo.com"
                    className="text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    support.devplexai@yahoo.com
                  </a>{" "}
                  or the help section.
                </li>
              </ul>
            </section>

            {/* User Responsibilities */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                7. User Responsibilities
              </h2>
              <p className="text-gray-600 dark:text-gray-300">You agree to:</p>
              <ul className="list-disc list-inside space-y-2 pl-6 text-gray-600 dark:text-gray-300 mt-4">
                <li>
                  Use the platform in compliance with applicable laws, including
                  data protection, intellectual property, and consumer
                  protection laws.
                </li>
                <li>
                  Provide accurate information for billing, verification, and
                  communication purposes.
                </li>
                <li>
                  Not reverse-engineer, decompile, or misuse Devplex AI's code
                  or algorithms.
                </li>
                <li>Avoid uploading harmful, illegal, or malicious content.</li>
                <li>
                  Respect the rights of other users and refrain from harassment
                  or disruptive behavior.
                </li>
              </ul>
            </section>

            {/* Intellectual Property */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                8. Intellectual Property
              </h2>
              <ul className="list-disc list-inside space-y-2 pl-6 text-gray-600 dark:text-gray-300">
                <li>
                  All software, content, logos, templates, and tools provided by
                  Devplex AI remain the property of Devplex AI or its licensors.
                </li>
                <li>
                  Users retain ownership of the content, data, and projects they
                  create using the platform.
                </li>
                <li>
                  You grant Devplex AI a limited, non-exclusive license to use
                  anonymized data for analytics, training models, and improving
                  services.
                </li>
              </ul>
            </section>

            {/* Third-Party Services */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                9. Third-Party Services
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                The platform may integrate with third-party providers like
                payment gateways, cloud services, or analytics tools. Devplex AI
                is not responsible for the data handling, policies, or failures
                of third-party services, though we work to ensure trusted
                partnerships.
              </p>
            </section>

            {/* Data Privacy and Security */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                10. Data Privacy and Security
              </h2>
              <ul className="list-disc list-inside space-y-2 pl-6 text-gray-600 dark:text-gray-300">
                <li>
                  Your data will be handled as per our Privacy Policy, which is
                  incorporated into these Terms.
                </li>
                <li>
                  Devplex AI implements industry-standard security practices but
                  cannot guarantee protection against all threats.
                </li>
              </ul>
            </section>

            {/* Termination */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                11. Termination
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Devplex AI may suspend or terminate your account if you:
              </p>
              <ul className="list-disc list-inside space-y-2 pl-6 text-gray-600 dark:text-gray-300 mt-4">
                <li>Violate these Terms</li>
                <li>Engage in fraud or abuse</li>
                <li>Compromise the security or integrity of the platform</li>
                <li>Distribute harmful content or malware</li>
              </ul>
              <p className="text-gray-600 dark:text-gray-300 mt-4">
                You may also close your account at any time. Termination does
                not relieve you of any payment obligations incurred before
                closure.
              </p>
            </section>

            {/* Disclaimer of Warranties */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                12. Disclaimer of Warranties
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                The Services are provided "as is" and "as available." Devplex AI
                does not guarantee uninterrupted or error-free performance. We
                disclaim warranties of merchantability, fitness for a particular
                purpose, and non-infringement to the fullest extent permitted by
                law.
              </p>
            </section>

            {/* Limitation of Liability */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                13. Limitation of Liability
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Devplex AI will not be liable for:
              </p>
              <ul className="list-disc list-inside space-y-2 pl-6 text-gray-600 dark:text-gray-300 mt-4">
                <li>Indirect, incidental, or consequential damages</li>
                <li>Loss of profits, data, or business opportunities</li>
                <li>Issues caused by third-party integrations or user error</li>
              </ul>
              <p className="text-gray-600 dark:text-gray-300 mt-4">
                Our liability is limited to the amount paid by the user in the
                past 12 months.
              </p>
            </section>

            {/* Indemnification */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                14. Indemnification
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                You agree to indemnify and hold Devplex AI harmless from claims,
                losses, liabilities, or expenses arising from your misuse of the
                platform, violation of these Terms, or infringement of
                third-party rights.
              </p>
            </section>

            {/* Changes to Terms */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                15. Changes to Terms
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Devplex AI reserves the right to update or modify these Terms
                with prior notice. Continued use of the platform after updates
                implies acceptance of the new Terms.
              </p>
            </section>

            {/* Governing Law */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                16. Governing Law
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                These Terms shall be governed by and construed in accordance
                with the laws of India, without regard to its conflict of laws
                provisions. Any disputes shall be subject to the exclusive
                jurisdiction of courts in India.
              </p>
            </section>

            {/* Contact Information */}
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                17. Contact Information
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                For questions, concerns, or disputes regarding these Terms,
                payment, or refunds, please contact:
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
            </section>

            {/* Final Note */}
            <section className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg mt-10">
              <p className="text-gray-600 dark:text-gray-300 italic">
                By using Devplex AI's platform, you agree to act responsibly,
                respect others, and contribute to a safe, innovative, and
                supportive community. We are committed to providing you with
                powerful tools, transparent policies, and a trusted environment
                where you can build, learn, and grow.
              </p>
            </section>
          </div>
        </div>
      </div>
      <Footer />
    </Layout>
  );
};

export default TermsAndConditions;
