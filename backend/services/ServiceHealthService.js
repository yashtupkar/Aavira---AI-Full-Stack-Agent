const axios = require("axios");
const mongoose = require("mongoose");
const ServiceHealthLog = require("../models/ServiceHealthLog");

class ServiceHealthService {
  constructor() {
    this.cache = {
      lastRunAt: null,
      results: null,
    };
    this.minCacheMs = 60 * 1000;
    this.responseTimeThresholdMs = 3000;
    this.services = [
      { name: "Database", check: this.checkDatabase.bind(this) },
      { name: "Google Auth", check: this.checkGoogleAuth.bind(this) },
      { name: "GitHub Auth", check: this.checkGitHubAuth.bind(this) },
      { name: "OpenRouter API", check: this.checkOpenRouter.bind(this) },
      { name: "Brevo API", check: this.checkBrevo.bind(this) },
      { name: "PayU", check: this.checkPayU.bind(this) },
      { name: "PhonePe", check: this.checkPhonePe.bind(this) },
    ];
  }

  async checkAllServices(force = false) {
    if (
      !force &&
      this.cache.lastRunAt &&
      Date.now() - this.cache.lastRunAt < this.minCacheMs &&
      this.cache.results
    ) {
      return this.cache.results;
    }

    const results = await Promise.allSettled(
      this.services.map(async (service) => {
        const startTime = Date.now();
        let status = "down";
        let errorMsg = null;
        let metadata = {};

        try {
          const result = await service.check();
          if (result.success) {
            status = "operational";
            if (result.message) metadata.note = result.message;
          } else {
            status = result.status || "degraded";
            errorMsg = result.message;
            metadata.recommendation = this.getRecommendation(
              service.name,
              result
            );
          }
        } catch (error) {
          status = "down";
          errorMsg = error.message;
          if (error.response) {
            errorMsg += ` (Status: ${error.response.status})`;
          }
          metadata.recommendation = this.getRecommendation(service.name, {
            error,
          });
        }

        const responseTime = Date.now() - startTime;

        // degrade if response time too high
        if (
          status === "operational" &&
          responseTime > this.responseTimeThresholdMs
        ) {
          status = "degraded";
          metadata.recommendation =
            "High latency detected. Check network connectivity and provider status page.";
        }

        return {
          serviceName: service.name,
          status,
          responseTime,
          error: errorMsg,
          timestamp: new Date(),
          metadata,
        };
      })
    );

    const processedResults = results
      .map((r) => (r.status === "fulfilled" ? r.value : null))
      .filter((r) => r);

    // Save results to DB
    await this.saveResults(processedResults);

    // Cache results
    this.cache.lastRunAt = Date.now();
    this.cache.results = processedResults;

    return processedResults;
  }

  async saveResults(results) {
    try {
      await ServiceHealthLog.insertMany(results);
    } catch (error) {
      console.error("Error saving service health logs:", error);
    }
  }

  async checkDatabase() {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.db.admin().ping();
      return { success: true };
    } else {
      throw new Error(`Database state is ${mongoose.connection.readyState}`);
    }
  }

  async checkGoogleAuth() {
    // Check if keys exist
    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
      return {
        success: false,
        message: "Google OAuth keys missing in environment",
      };
    }
    // Check Google OpenID configuration endpoint
    await axios.get(
      "https://accounts.google.com/.well-known/openid-configuration",
      { timeout: 5000 }
    );
    return { success: true };
  }

  async checkGitHubAuth() {
    // Check if keys exist
    if (!process.env.GITHUB_CLIENT_ID || !process.env.GITHUB_CLIENT_SECRET) {
      return {
        success: false,
        message: "GitHub OAuth keys missing in environment",
      };
    }
    // Check GitHub API status or meta endpoint
    await axios.get("https://api.github.com/meta", {
      timeout: 5000,
      headers: { "User-Agent": "DevplexAi-HealthCheck" },
    });
    return { success: true };
  }

  async checkOpenRouter() {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return {
        success: false,
        message: "OpenRouter API Key missing in environment",
      };
    }

    try {
      const response = await axios.get(
        "https://openrouter.ai/api/v1/auth/key",
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
          },
          timeout: 5000,
        }
      );

      if (response.status === 200 && response.data?.data) {
        return { success: true };
      }
      return {
        success: false,
        message: "Invalid response from OpenRouter auth endpoint",
      };
    } catch (error) {
      if (error.response?.status === 401) {
        return {
          success: false,
          status: "down",
          statusCode: 401,
          message: "OpenRouter API Key is disabled or invalid (401)",
        };
      }
      throw error;
    }
  }

  async checkBrevo() {
    const apiKey = process.env.BREVO_API_KEY;
    if (!apiKey) {
      return {
        success: false,
        message: "Brevo API Key missing in environment",
      };
    }

    try {
      await axios.get("https://api.brevo.com/v3/account", {
        headers: {
          "api-key": apiKey,
          accept: "application/json",
        },
        timeout: 5000,
      });
      return { success: true };
    } catch (error) {
      if (error.response?.status === 401) {
        return {
          success: false,
          status: "down",
          statusCode: 401,
          message: "Invalid Brevo API Key (401)",
        };
      }
      throw error;
    }
  }

  async checkPayU() {
    if (!process.env.PAYU_KEY || !process.env.PAYU_SALT) {
      return { success: false, message: "PayU keys missing in environment" };
    }

    // Check PayU production or test URL depending on config, or just default to one
    // Using HEAD request to avoid downloading content
    const url =
      process.env.PAYU_ENV === "LIVE"
        ? "https://secure.payu.in/_payment"
        : "https://test.payu.in/_payment";
    try {
      // PayU endpoint might return 404 or 405 for GET/HEAD but that means server is up
      await axios.get(url, { timeout: 5000 });
    } catch (error) {
      // If it's a 4xx error (client error), the server is reachable
      if (
        error.response &&
        error.response.status >= 400 &&
        error.response.status < 500
      ) {
        return { success: true };
      }
      throw error;
    }
    return { success: true };
  }

  async checkPhonePe() {
    if (!process.env.PHONEPE_MERCHANT_ID || !process.env.PHONEPE_SALT_KEY) {
      return { success: false, message: "PhonePe keys missing in environment" };
    }

    const url =
      process.env.PHONEPE_ENV === "LIVE"
        ? "https://api.phonepe.com/apis/hermes/pg/v1/pay"
        : "https://api-preprod.phonepe.com/apis/pg-sandbox/pg/v1/pay";

    try {
      // Expecting 405 Method Not Allowed or 401 Unauthorized for GET/HEAD on POST endpoint
      await axios.get(url, { timeout: 5000 });
    } catch (error) {
      if (
        error.response &&
        error.response.status >= 400 &&
        error.response.status < 500
      ) {
        return { success: true };
      }
      throw error;
    }
    return { success: true };
  }

  getRecommendation(serviceName, context) {
    const statusCode = context?.statusCode || context?.error?.response?.status;
    if (statusCode === 401 || statusCode === 403) {
      return "Authentication failed. Verify API keys/tokens and provider permissions.";
    }
    if (statusCode === 429) {
      return "Rate limited. Reduce request frequency or review quota limits.";
    }
    const msg = context?.error?.message || context?.message || "";
    if (/ENOTFOUND|ECONNREFUSED|ECONNRESET|ETIMEDOUT/i.test(msg)) {
      return "Network/DNS issue. Check internet connectivity, DNS resolution, and firewall rules.";
    }
    if (serviceName === "Database") {
      return "Database not reachable. Check MongoDB connection string and server status.";
    }
    if (serviceName === "PayU" || serviceName === "PhonePe") {
      return "Payment gateway connectivity issue. Verify environment config and provider status.";
    }
    return "Check provider status page, credentials, and recent configuration changes.";
  }
}

module.exports = new ServiceHealthService();
