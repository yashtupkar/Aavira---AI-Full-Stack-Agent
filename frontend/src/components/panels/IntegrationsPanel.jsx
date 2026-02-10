import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Eye,
  EyeOff,
  ExternalLink,
  ChevronDown,
} from "lucide-react";
import { RiSupabaseLine } from "react-icons/ri";
import { SiStripe, SiResend, SiGoogleanalytics, SiOpenai } from "react-icons/si";

const INTEGRATIONS = [
  {
    id: "supabase",
    name: "Supabase",
    description: "Sync up your app with robust and scalable database",
    icon: RiSupabaseLine,
    category: "Database",
    connected: true,
    org: "yashtupkar6@gmail.com's Org",
    helpLink: "https://supabase.com/docs",
  },
  {
    id: "resend",
    name: "Resend",
    description: "Resend is a developer-friendly platform for sending, receiving, and managing transactional emails with ease and reliability.",
    icon: SiResend,
    category: "Email",
    connected: false,
    apiKeyRequired: true,
    helpLink: "https://resend.com/docs",
  },
  {
    id: "stripe",
    name: "Stripe",
    description: "Stripe is a platform that enables businesses to accept online payments and manage financial operations seamlessly.",
    icon: SiStripe,
    category: "Payments",
    connected: false,
    apiKeyRequired: true,
    helpLink: "https://stripe.com/docs",
  },
  {
    id: "googleanalytics",
    name: "Google Analytics",
    description: "Google Analytics is a web analytics service that tracks and reports website traffic and user behavior in real time.",
    icon: SiGoogleanalytics,
    category: "Analytics",
    connected: false,
    apiKeyRequired: true,
    helpLink: "https://analytics.google.com",
  },
  {
    id: "adsense",
    name: "AdSense",
    description: "Google AdSense is a free program that allows website owners and content creators to earn money by displaying targeted ads on their sites or videos.",
    icon: SiOpenai,
    category: "Monetization",
    connected: false,
    apiKeyRequired: true,
    helpLink: "https://adsense.google.com",
  },
];

export default function IntegrationsPanel({ sessionId }) {
  const [expandedId, setExpandedId] = useState("supabase");
  const [apiKeys, setApiKeys] = useState({});
  const [showApiKey, setShowApiKey] = useState({});
  const [connectedIntegrations, setConnectedIntegrations] = useState(
    INTEGRATIONS.reduce((acc, integration) => {
      acc[integration.id] = integration.connected;
      return acc;
    }, {})
  );

  const handleToggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const handleApiKeyChange = (id, value) => {
    setApiKeys((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleToggleApiKeyVisibility = (id) => {
    setShowApiKey((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleConnect = (id) => {
    setConnectedIntegrations((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="w-full h-full bg-black overflow-y-auto">
      <div className="p-6 md:p-8 max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-white">Integrations</h1>
          <p className="text-sm text-zinc-400 mt-1">Connect third-party services to your project</p>
        </div>

        {/* Integrations List - Accordion Style */}
        <div className="space-y-4">
          {INTEGRATIONS.map((integration) => {
            const IconComponent = integration.icon;
            const isExpanded = expandedId === integration.id;
            const isConnected = connectedIntegrations[integration.id];
            const hasApiKey = !!apiKeys[integration.id];

            return (
              <motion.div
                key={integration.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
                className="rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden"
              >
                {/* Header Button */}
                <button
                  onClick={() => handleToggleExpand(integration.id)}
                  className="w-full flex items-center justify-between px-5 py-4 hover:bg-zinc-800/50 transition-colors"
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-md bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-200 flex-shrink-0">
                      <IconComponent size={18} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="text-sm font-medium text-white truncate">
                          {integration.name}
                        </h3>
                        {isConnected && (
                          <span className="inline-flex items-center gap-2 text-xs text-green-400 bg-green-900/10 px-2 py-0.5 rounded-full border border-green-800 flex-shrink-0">
                            <span className="w-2 h-2 rounded-full bg-green-400" />
                            Connected
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-400 truncate mt-1">
                        {integration.description}
                      </p>
                    </div>
                  </div>

                  <ChevronDown
                    size={20}
                    className={`text-zinc-400 transition-transform flex-shrink-0 ml-3 ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Expanded Content */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      key="content"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="border-t border-zinc-800 bg-zinc-900/60 px-5 py-4"
                    >
                      {/* Inner Card Panel */}
                      <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-4 space-y-4">
                        {/* Supabase Configuration */}
                        {integration.id === "supabase" && (
                          <>
                            <div className="flex items-start justify-between">
                              <div>
                                <div className="text-xs text-zinc-400 font-medium">
                                  {integration.org}
                                </div>
                                <div className="text-sm text-zinc-300 mt-1">
                                  Select a Supabase project to connect
                                </div>
                              </div>
                              <button className="text-sm text-red-400 hover:text-red-300 font-medium transition-colors">
                                Disconnect
                              </button>
                            </div>

                            <select className="w-full bg-zinc-900 text-zinc-200 border border-zinc-700 rounded-md px-3 py-2 focus:outline-none focus:border-blue-600 text-sm">
                              <option className="bg-zinc-900">Select an option...</option>
                              <option className="bg-zinc-900">Project 1</option>
                              <option className="bg-zinc-900">Project 2</option>
                            </select>

                            <div className="flex items-center justify-between">
                              <a
                                href={integration.helpLink}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
                              >
                                Create new Supabase project
                              </a>
                              <button
                                disabled
                                className="px-4 py-2 bg-zinc-700 text-zinc-300 rounded-md text-sm font-medium disabled:opacity-50 cursor-not-allowed"
                              >
                                Save
                              </button>
                            </div>
                          </>
                        )}

                        {/* API Key Configuration */}
                        {integration.apiKeyRequired && (
                          <>
                            <div>
                              <label className="block text-sm font-medium text-zinc-200 mb-2">
                                {integration.name} API Key
                              </label>
                              <div className="relative">
                                <input
                                  type={showApiKey[integration.id] ? "text" : "password"}
                                  placeholder="re-••••••••••••••••"
                                  value={apiKeys[integration.id] || ""}
                                  onChange={(e) =>
                                    handleApiKeyChange(integration.id, e.target.value)
                                  }
                                  className="w-full bg-zinc-900 text-zinc-200 border border-zinc-700 rounded-md px-3 py-2 placeholder-zinc-600 focus:outline-none focus:border-blue-600 text-sm"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleToggleApiKeyVisibility(integration.id)
                                  }
                                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 transition-colors"
                                >
                                  {showApiKey[integration.id] ? (
                                    <EyeOff size={16} />
                                  ) : (
                                    <Eye size={16} />
                                  )}
                                </button>
                              </div>
                            </div>

                            <div className="flex items-center justify-between">
                              <a
                                href={integration.helpLink}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
                              >
                                How to get {integration.name} API Key?
                              </a>
                              <button
                                onClick={() => handleConnect(integration.id)}
                                disabled={!hasApiKey}
                                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                                  hasApiKey
                                    ? "bg-blue-600 text-white hover:bg-blue-700"
                                    : "bg-zinc-700 text-zinc-400 cursor-not-allowed opacity-50"
                                }`}
                              >
                                Save
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
