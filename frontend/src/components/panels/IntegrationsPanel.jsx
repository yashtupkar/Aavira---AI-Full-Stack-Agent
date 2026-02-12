import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Eye,
  EyeOff,
  ExternalLink,
  ChevronDown,
  ArrowLeft,
  Check,
  LinkIcon,
} from "lucide-react";
import { RiSupabaseLine } from "react-icons/ri";
import { SiStripe, SiResend, SiGoogleanalytics, SiOpenai, SiPerplexity } from "react-icons/si";

const INTEGRATIONS = [
  {
    id: "supabase",
    name: "Supabase",
    description: "Sync up your app with robust and scalable database",
    icon: RiSupabaseLine,
    logo: "/assets/IntegrationsLogo/supabase.png",
    category: "Database",
    connected: true,
    org: "yashtupkar6@gmail.com's Org",
    helpLink: "https://supabase.com/docs",
    color: "text-emerald-400",
  },
  {
    id: "twillo",
    name: "Twillo",
    description:
      "Twillo is a cloud communications platform that enables businesses to send and receive SMS, voice, and video messages programmatically.",
    icon: SiResend,
    category: "Communication",
    connected: false,
    apiKeyRequired: true,
    fields: [
      {
        id: "accountSid",
        label: "Twilio Account SID",
        placeholder: "Enter Account SID",
        type: "text",
      },
      {
        id: "authToken",
        label: "Twilio Auth Token",
        placeholder: "Enter Twilio Auth token",
        type: "password",
      },
      {
        id: "fromPhoneNumber",
        label: "From Phone Number",
        placeholder: "Enter from phone number",
        type: "text",
      },
    ],
    helpLink: "https://www.twillo.com/docs",
    logo: "/assets/IntegrationsLogo/twillo.png",
    helpLinkText:"Twillo AuthToken and AccountSID",
    color: "text-red-500",
  },
  {
    id: "stripe",
    name: "Stripe",
    description:
      "Stripe is a platform that enables businesses to accept online payments and manage financial operations seamlessly.",
    logo: "/assets/IntegrationsLogo/stripe.png",
    category: "Payments",
    connected: false,
    apiKeyRequired: true,
    fields: [
      {
        id: "secretKey",
        label: "Stripe Secret Key",
        placeholder: "Enter your stripe secret key",
        type: "password",
      },
      {
        id: "publishableKey",
        label: "Stripe Publishable Key",
        placeholder: "Enter your stripe publishable key",
        type: "password",
      },
    ],
    helpLink: "https://stripe.com/docs",
    color: "text-indigo-400",
    helpLinkText:"Stripe API Keys",
  },
  {
    id: "googleanalytics",
    name: "Google Analytics",
    description:
      "Google Analytics is a web analytics service that tracks and reports website traffic and user behavior in real time.",
    icon: SiGoogleanalytics,
    logo: "/assets/IntegrationsLogo/google-analytics.png",
    category: "Analytics",
    connected: false,
    apiKeyRequired: true,
    helpLink: "https://analytics.google.com",
    helpLinkText:"Google Analytics API Key",
    color: "text-orange-400",
  },
  {
    id: "perplexity",
    name: "Perplexity",
    description:
      "Perplexity is an AI-powered search engine that provides concise, accurate answers by combining web searches with natural language processing.",
    icon: SiPerplexity,
    category: "Web Search AI",
    connected: false,
    apiKeyRequired: true,
    helpLink: "https://docs.perplexity.ai/docs/getting-started/overview#generate-an-api-key",
    helpLinkText:"Perplexity API Key",
    color: "text-teal-400",
  },
  {
    id: "openai",
    name: "OpenAI",
    description:
      "OpenAI offers cutting-edge AI models for various applications, including natural language processing and generation.",
    icon: SiOpenai,
    category: "AI",
    connected: false,
    apiKeyRequired: true,
    helpLink: "https://platform.openai.com/api-keys",
    helpLinkText:"OpenAI API Key",
    color: "text-white",
  },
  {
    id: "anthropic",
    name: "Anthropic",
    description:
      "Anthropic is an AI research company developing safe, interpretable, and value-aligned models like Claude for natural language tasks.",
    category: "AI",
    connected: false,
    apiKeyRequired: true,
    helpLink: "https://platform.claude.com/settings/keys",
    helpLinkText:"Anthropic API Key",
    logo: "/assets/IntegrationsLogo/antropic.png",
    color: "text-amber-100",
  },
];

export default function IntegrationsPanel({ sessionId }) {
  const [selectedIntegration, setSelectedIntegration] = useState(null);
  const [apiKeys, setApiKeys] = useState({});
  const [showApiKey, setShowApiKey] = useState({});
  const [connectedIntegrations, setConnectedIntegrations] = useState(
    INTEGRATIONS.reduce((acc, integration) => {
      acc[integration.id] = integration.connected;
      return acc;
    }, {})
  );

  // Responsive Grid Logic
  const containerRef = useRef(null);
  const [columns, setColumns] = useState(3);

  useEffect(() => {
    if (!containerRef.current) return;

    const updateColumns = () => {
      const width = containerRef.current.offsetWidth;
      if (width < 500) {
        setColumns(1);
      } else if (width < 800) {
        setColumns(2);
      } else {
        setColumns(3);
      }
    };

    const observer = new ResizeObserver(updateColumns);
    observer.observe(containerRef.current);
    
    // Initial check
    updateColumns();

    return () => observer.disconnect();
  }, []);

  const handleApiKeyChange = (id, value) => {
    setApiKeys((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleFieldChange = (integrationId, fieldId, value) => {
    setApiKeys((prev) => ({
      ...prev,
      [integrationId]: {
        ...(typeof prev[integrationId] === "object" ? prev[integrationId] : {}),
        [fieldId]: value,
      },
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
    <div className="w-full h-full bg-zinc-900 relative overflow-hidden" ref={containerRef}>
      <AnimatePresence initial={false} mode="wait">
        {!selectedIntegration ? (
          <motion.div
            key="grid"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="w-full h-full overflow-y-auto scrollbar-custom p-4 md:p-6"
          >
            {/* Header */}
             <div className="mb-6">
        <h1 className="text-xl font-semibold text-white flex items-center gap-2">
          <LinkIcon className="text-white" />
          Connections
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
                Connect third-party services to your project
        </p>
      </div>
           

            {/* Grid Layout */}
            <div 
              className="grid gap-3"
              style={{ 
                gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` 
              }}
            >
              {INTEGRATIONS.map((integration) => {
                const IconComponent = integration.icon;
                const isConnected = connectedIntegrations[integration.id];

                return (
                  <motion.button
                    key={integration.id}
                    onClick={() => setSelectedIntegration(integration)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex flex-col text-left bg-zinc-800 cursor-pointer border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/50 rounded-xl p-3 transition-all group relative overflow-hidden"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`w-10 h-10 rounded-lg p-1.5  bg-zinc-800 border border-zinc-700 flex items-center justify-center ${!integration.logo ? (integration.color || "text-zinc-200") : ""} group-hover:text-white transition-colors shrink-0 overflow-hidden`}>
                        {integration.logo ? (
                          <img
                            src={integration.logo}
                            alt={integration.name}
                            className="w-full h-full object-cover rounded-sm"
                          />
                        ) : (
                          <IconComponent size={20} />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-medium text-white text-sm truncate">
                          {integration.name}
                        </h3>
                        <p className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider">
                          {integration.category}
                        </p>
                      </div>
                      {isConnected && (
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                      )}
                    </div>

                    <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed mb-1">
                      {integration.description}
                    </p>
                    
                    {isConnected && (
                      <div className="mt-2 flex items-center gap-1 text-[10px] text-green-400 font-medium">
                        <Check size={10} />
                        Connected
                      </div>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="detail"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 z-20 bg-zinc-900 flex flex-col"
          >
            {/* Detail Header */}
            <div className="flex items-center gap-4 p-3 border-b border-zinc-800 bg-zinc-800">
              <button
                onClick={() => setSelectedIntegration(null)}
                className="w-8 h-8 rounded-full hover:bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
              >
                <ArrowLeft size={18} />
              </button>
              <div className="flex items-center gap-3">
               
                <h2 className="text-lg font-semibold text-white">
                  {selectedIntegration.name}
                </h2>
              </div>
            </div>

            {/* Detail Content */}
            <div className="flex-1 overflow-y-auto scrollbar-custom p-6 md:p-8">
             
              <div className="max-w-2xl mx-auto space-y-8">
                <div>
                   <div className="flex items-center mb-4  gap-3">
                <div className={`w-10 h-10 p-1 rounded-md bg-zinc-800 border border-zinc-700 flex items-center justify-center ${!selectedIntegration.logo ? (selectedIntegration.color || "text-zinc-200") : ""} overflow-hidden`}>
                  {selectedIntegration.logo ? (
                    <img
                      src={selectedIntegration.logo}
                      alt={selectedIntegration.name}
                      className="w-full h-full object-cover rounded-sm"
                    />
                  ) : (
                    <selectedIntegration.icon size={20} />
                  )}
                </div>
                <h2 className="text-lg font-semibold text-white">
                  {selectedIntegration.name}
                </h2>
              </div>
                  <p className="text-zinc-400 leading-relaxed">
                    {selectedIntegration.description}
                  </p>
               
                </div>

                <div className="bg-zinc-800 border border-zinc-800 rounded-xl p-6">
                  <h3 className="text-base font-medium text-white mb-6 flex items-center gap-2">
                    Configuration
                    {connectedIntegrations[selectedIntegration.id] && (
                      <span className="text-xs bg-green-900/20 text-green-400 px-2 py-0.5 rounded-full border border-green-900/50">
                        Active
                      </span>
                    )}
                  </h3>

                  {/* Supabase Specific UI */}
                  {selectedIntegration.id === "supabase" && (
                    <div className="space-y-6">
                      {!connectedIntegrations[selectedIntegration.id] ? (
                        <div className="flex flex-col items-center justify-center py-8 text-center">
                          <div className="w-16 h-16 bg-zinc-800 rounded-2xl flex items-center justify-center mb-6 border border-zinc-700 shadow-xl">
                            <RiSupabaseLine size={32} className="text-[#3ECF8E]" />
                          </div>
                          <h3 className="text-xl font-semibold text-white mb-2">
                            Connect with Supabase
                          </h3>
                          <p className="text-zinc-400 text-sm max-w-sm mb-8 leading-relaxed">
                            We won't make any changes at this step, and you can always
                            disconnect.
                          </p>
                          <button
                            onClick={() => handleConnect("supabase")}
                            className="bg-white text-black px-10 py-2.5 rounded-lg font-medium hover:bg-zinc-200 transition-colors shadow-lg shadow-white/5"
                          >
                            Connect
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-start justify-between bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
                            <div>
                              <div className="text-xs text-zinc-500 font-medium uppercase tracking-wider mb-1">
                                Current Organization
                              </div>
                              <div className="text-sm text-zinc-200 font-medium">
                                {selectedIntegration.org}
                              </div>
                            </div>
                            <button
                              onClick={() => handleConnect("supabase")}
                              className="text-xs text-red-400 hover:text-red-300 font-medium transition-colors px-3 py-1.5 hover:bg-red-400/10 rounded-md"
                            >
                              Disconnect
                            </button>
                          </div>

                          <div className="space-y-2">
                            <label className="text-sm text-zinc-400">Project</label>
                            <select className="w-full bg-zinc-900 text-zinc-200 border border-zinc-700 rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-sm transition-all">
                              <option className="bg-zinc-900">Select a project...</option>
                              <option className="bg-zinc-900">Project 1</option>
                              <option className="bg-zinc-900">Project 2</option>
                            </select>
                          </div>

                          <div className="pt-2 flex justify-end">
                            <button
                              disabled
                              className="px-4 py-2 bg-zinc-700 text-zinc-300 rounded-lg text-sm font-medium disabled:opacity-50 cursor-not-allowed"
                            >
                              Save Changes
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {/* Generic API Key UI */}
                  {(selectedIntegration.apiKeyRequired || selectedIntegration.fields) && (
                    <div className="space-y-6">
                      {selectedIntegration.fields ? (
                        selectedIntegration.fields.map((field) => (
                          <div key={field.id} className="space-y-2">
                            <label className="block text-sm font-medium text-zinc-300">
                              {field.label}
                            </label>
                            <div className="relative">
                              <input
                                type={
                                  field.type === "password" &&
                                  !showApiKey[
                                    `${selectedIntegration.id}-${field.id}`
                                  ]
                                    ? "password"
                                    : "text"
                                }
                                placeholder={field.placeholder}
                                value={
                                  apiKeys[selectedIntegration.id]?.[field.id] ||
                                  ""
                                }
                                onChange={(e) =>
                                  handleFieldChange(
                                    selectedIntegration.id,
                                    field.id,
                                    e.target.value
                                  )
                                }
                                className="w-full bg-zinc-900 text-zinc-200 border border-zinc-700 rounded-lg px-4 py-2.5 pr-10 placeholder-zinc-600 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-sm transition-all font-mono"
                              />
                              {field.type === "password" && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleToggleApiKeyVisibility(
                                      `${selectedIntegration.id}-${field.id}`
                                    )
                                  }
                                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                                >
                                  {showApiKey[
                                    `${selectedIntegration.id}-${field.id}`
                                  ] ? (
                                    <EyeOff size={16} />
                                  ) : (
                                    <Eye size={16} />
                                  )}
                                </button>
                              )}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-zinc-300">
                            API Key
                          </label>
                          <div className="relative">
                            <input
                              type={
                                showApiKey[selectedIntegration.id]
                                  ? "text"
                                  : "password"
                              }
                              placeholder={`Enter your ${selectedIntegration.name} API Key`}
                              value={apiKeys[selectedIntegration.id] || ""}
                              onChange={(e) =>
                                handleApiKeyChange(
                                  selectedIntegration.id,
                                  e.target.value
                                )
                              }
                              className="w-full bg-zinc-900 text-zinc-200 border border-zinc-700 rounded-lg px-4 py-2.5 pr-10 placeholder-zinc-600 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-sm transition-all font-mono"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleApiKeyVisibility(selectedIntegration.id)
                              }
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                            >
                              {showApiKey[selectedIntegration.id] ? (
                                <EyeOff size={16} />
                              ) : (
                                <Eye size={16} />
                              )}
                            </button>
                          </div>
                          <p className="text-xs text-zinc-500">
                            Your key is encrypted and stored securely.
                          </p>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-2">
                         <a
                            href={selectedIntegration.helpLink}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sm text-blue-400 hover:text-blue-300  cursor-pointer transition-colors"
                          >
                            How to get {selectedIntegration.helpLinkText}?
                          </a>
                        <button
                          onClick={() => handleConnect(selectedIntegration.id)}
                          disabled={
                            selectedIntegration.fields
                              ? !selectedIntegration.fields.every(
                                  (f) =>
                                    apiKeys[selectedIntegration.id]?.[f.id]
                                )
                              : !apiKeys[selectedIntegration.id]
                          }
                          className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${
                            (
                              selectedIntegration.fields
                                ? selectedIntegration.fields.every(
                                    (f) =>
                                      apiKeys[selectedIntegration.id]?.[f.id]
                                  )
                                : apiKeys[selectedIntegration.id]
                            )
                              ? "bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-900/20"
                              : "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                          }`}
                        >
                          {connectedIntegrations[selectedIntegration.id]
                            ? "Update Key"
                            : "Connect"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
