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
            <p className="text-gray-600 dark:text-gray-400">
              Last Updated: 30 June 2025
            </p>
          </header>

          {/* Terms Sections */}
          <div className="space-y-8">
            <section className="text-left">
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                Acceptance of Terms
              </h2>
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
                  business purposes, but you are responsible for ensuring
                  compliance with applicable laws.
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
                Users must adhere to the pricing and payment terms outlined on
                our platform. Subscription fees are non-refundable unless
                explicitly stated.
              </p>
            </section>

            <section className="text-left">
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                Return and Refund Policy – Devplex AI
              </h2>
              <p className="text-gray-600 dark:text-gray-300 pl-4">
                At Devplex AI, we offer digital services and AI-driven software
                tools delivered instantly via our web platform. Due to the
                nature of our product (SaaS platform and AI-generated outputs),
                all purchases are final, and we do not offer returns, exchanges,
                or refunds for any subscription plans, credit purchases, or
                usage-based fees once the transaction is complete.
              </p>
            </section>
            <section className="text-left">
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                Before Upgrading or Purchasing Credits:
              </h2>
              <p className="text-gray-600 dark:text-gray-300 pl-4">
                We encourage all users to start with our Free Plan to fully
                explore the platform and understand how Devplex AI works before
                committing to a paid plan.
              </p>
            </section>
            <section className="text-left">
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                No Refunds for the Following:
              </h2>
              <ul>
                <li>Subscription fees (Starter, Business, Enterprise plans)</li>
                <li>Purchased credits (even if unused)</li>
                <li>
                  Service interruptions caused by external factors (internet
                  outages, user-side issues)
                </li>
                <li>
                  Dissatisfaction after use (as usage triggers real-time
                  resource costs for us)
                </li>
              </ul>
            </section>
            <section className="text-left">
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                Exceptions (at Devplex AI’s discretion):
              </h2>
              <p className="text-gray-600 dark:text-gray-300 pl-4">
                In rare cases of platform-wide technical failures preventing
                access for an extended period (48+ hours), we may offer credit
                extensions or pro-rata adjustments.
              </p>
            </section>
            <section className="text-left">
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                Updates to Terms
              </h2>
              <p className="text-gray-600 dark:text-gray-300 pl-4">
                We reserve the right to update these Terms & Conditions at any
                time. Continued use of Devplex AI constitutes acceptance of the
                revised terms.
              </p>
            </section>

            <section className="text-left">
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                Contact Information
              </h2>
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
