/**
 * Centralized Backend Brand Configuration
 * Update this file to rebrand across OpenRouter headers, prompts, and logs.
 */
module.exports = {
  name: process.env.BRAND_NAME || "Devplex",
  tagline: process.env.BRAND_TAGLINE || "AI Software Studio",
  url: process.env.BRAND_URL || "https://www.devplex.in",
  supportEmail: process.env.BRAND_EMAIL || "support@devplex.in",
};
