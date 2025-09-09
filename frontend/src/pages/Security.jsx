import React from "react";
import Layout from "../layout/layout";
import Footer from "../components/globalComponents/Footer";
import { Helmet } from "react-helmet";

const Security = () => {
  return (
    <Layout>
      <Helmet>
        <title>Security - Devplex</title>
      </Helmet>
      <div className="min-h-screen pt-10 bg-white dark:bg-gradient-to-b dark:from-gray-900 dark:to-black text-gray-800 dark:text-white">
        <div className="container mx-auto px-4 py-8 md:py-16 max-w-4xl">
          {/* Header */}
          <header className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent">
              Security at Devplex AI
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              Last Updated: 29 Aug 2025
            </p>
          </header>

          {/* Security Sections */}
          <div className="space-y-8">
            {/* Data Protection */}
            <section className="text-left">
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                Data Protection & Privacy
              </h2>
              <div className="space-y-2 pl-4">
                <p className="text-gray-600 dark:text-gray-300">
                  We employ industry-standard encryption protocols (AES-256, TLS
                  1.3) to safeguard data in transit and at rest.
                </p>
                <p className="text-gray-600 dark:text-gray-300">
                  Strict access control mechanisms ensure only authorized users
                  can interact with your data.
                </p>
                <p className="text-gray-600 dark:text-gray-300">
                  Compliant with GDPR, CCPA, and other major data privacy
                  regulations.
                </p>
              </div>
            </section>

            {/* Secure AI Development */}
            <section className="text-left">
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                Secure AI Development
              </h2>
              <div className="space-y-2 pl-4">
                <p className="text-gray-600 dark:text-gray-300">
                  AI models are continuously monitored and optimized to identify
                  and mitigate potential security vulnerabilities.
                </p>
                <p className="text-gray-600 dark:text-gray-300">
                  Regular security audits and automated threat detection systems
                  ensure the safety of your applications.
                </p>
              </div>
            </section>

            {/* Infrastructure Security */}
            <section className="text-left">
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                Infrastructure Security
              </h2>
              <div className="space-y-2 pl-4">
                <p className="text-gray-600 dark:text-gray-300">
                  Deployed on trusted cloud providers with robust physical and
                  network security measures.
                </p>
                <p className="text-gray-600 dark:text-gray-300">
                  Firewalls, DDoS protection, and advanced intrusion detection
                  systems are implemented to prevent unauthorized access.
                </p>
              </div>
            </section>

            {/* Continuous Monitoring */}
            <section className="text-left">
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                Continuous Monitoring & Updates
              </h2>
              <div className="space-y-2 pl-4">
                <p className="text-gray-600 dark:text-gray-300">
                  Automated systems provide real-time monitoring of all
                  components to detect and respond to threats instantly.
                </p>
                <p className="text-gray-600 dark:text-gray-300">
                  Regular updates ensure compliance with the latest security
                  standards and practices.
                </p>
              </div>
            </section>

            {/* DevSecOps */}
            <section className="text-left">
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                Secure DevOps (DevSecOps)
              </h2>
              <div className="space-y-2 pl-4">
                <p className="text-gray-600 dark:text-gray-300">
                  Integrated security checks throughout CI/CD pipelines to
                  detect and resolve vulnerabilities early.
                </p>
                <p className="text-gray-600 dark:text-gray-300">
                  Automated compliance checks to ensure adherence to best
                  practices and regulatory requirements.
                </p>
              </div>
            </section>

            {/* Incident Response */}
            <section className="text-left">
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                Incident Response & Recovery
              </h2>
              <div className="space-y-2 pl-4">
                <p className="text-gray-600 dark:text-gray-300">
                  Comprehensive backup and disaster recovery plans to maintain
                  data integrity and availability.
                </p>
                <p className="text-gray-600 dark:text-gray-300">
                  Transparent reporting and communication channels in case of
                  security incidents.
                </p>
              </div>
            </section>

            {/* Code Compliance & Security */}
            <section className="text-left">
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                Code Compliance & Security at Devplex AI
              </h2>
              <p className="text-gray-600 dark:text-gray-300 pl-4 mb-4">
                At Devplex AI, we understand that trust, compliance, and
                security are non-negotiable in software development. Our
                platform is built with enterprise-grade safeguards to ensure
                applications generated are production-ready, secure, and
                compliant with industry standards.
              </p>

              <h3 className="text-xl font-medium mt-4 mb-2 text-gray-800 dark:text-gray-200">
                Code Compliance
              </h3>
              <ul className="list-disc list-inside space-y-2 pl-6 text-gray-600 dark:text-gray-300">
                <li>
                  Best Practices by Default – Code generated follows established
                  frameworks (React, Node.js, Express, PostgreSQL, etc.) with
                  clean architecture.
                </li>
                <li>
                  Linting & Static Analysis – Automated checks for style,
                  performance, and maintainability.
                </li>
                <li>
                  OWASP Guidelines – Adheres to OWASP Top 10 to prevent
                  vulnerabilities like SQL injection, XSS, CSRF.
                </li>
                <li>
                  Regulatory Alignment – Configurable for compliance with GDPR,
                  SOC 2, ISO 27001, HIPAA (where applicable).
                </li>
              </ul>

              <h3 className="text-xl font-medium mt-6 mb-2 text-gray-800 dark:text-gray-200">
                🔒 Security Features
              </h3>
              <ul className="list-disc list-inside space-y-2 pl-6 text-gray-600 dark:text-gray-300">
                <li>
                  Authentication & Authorization – Built-in secure auth with
                  role-based access control (RBAC).
                </li>
                <li>
                  Data Encryption – Encryption at rest (AES-256) and in transit
                  (TLS 1.3).
                </li>
                <li>
                  Secrets Management – API keys, tokens, and environment
                  variables stored securely (no hardcoding).
                </li>
                <li>
                  Vulnerability Scanning – Continuous security audits and
                  dependency checks (via tools like Snyk).
                </li>
                <li>
                  Audit Logging – Track all system and user activities for
                  accountability.
                </li>
              </ul>

              <h3 className="text-xl font-medium mt-6 mb-2 text-gray-800 dark:text-gray-200">
                Why This Matters
              </h3>
              <p className="text-gray-600 dark:text-gray-300 pl-4">
                By embedding compliance and security into the code generation
                pipeline itself, Devplex AI ensures startups and enterprises can
                ship faster without sacrificing safety—something generic
                low-code/no-code tools often overlook.
              </p>
            </section>

            {/* Closing Statement */}
            <section className="text-left">
              <h2 className="text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                Your Security, Our Priority
              </h2>
              <p className="text-gray-600 dark:text-gray-300 pl-4">
                At Devplex AI, we are committed to providing you with a secure,
                reliable, and efficient platform. Your innovation deserves the
                highest level of protection, and we ensure that at every step.
              </p>
            </section>
          </div>
        </div>
      </div>
      <Footer />
    </Layout>
  );
};

export default Security;
