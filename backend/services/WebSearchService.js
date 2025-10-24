const axios = require("axios");

// Create axios instance for Perplexity API
const createClient = (apiKey) => {
  return axios.create({
    baseURL: "https://api.perplexity.ai",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
  });
};

/**
 * Format the API response into a structured format
 */
const formatResults = (data) => {
  if (!data.choices || data.choices.length === 0) {
    return { answer: "No results found.", sources: [] };
  }

  const message = data.choices[0].message;

  // Extract sources if available
  const sources = extractSources(data);

  return {
    answer: message.content,
    sources: sources,
    model: data.model,
    usage: data.usage,
  };
};

/**
 * Extract sources from the response
 */
const extractSources = (data) => {
  const sources = [];

  if (data.citations) {
    return data.citations.map((citation) => ({
      title: citation.title || "Unknown",
      url: citation.url,
      domain: citation.domain,
    }));
  }

  // Alternative: Try to extract URLs from the content
  const content = data.choices[0]?.message?.content || "";
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const urls = content.match(urlRegex) || [];

  urls.forEach((url) => {
    try {
      const domain = new URL(url).hostname;
      sources.push({
        title: domain,
        url: url,
        domain: domain,
      });
    } catch (error) {
      // Invalid URL, skip
    }
  });

  return sources;
};

/**
 * Perform a web search using Perplexity API
 */
const search = async (apiKey, query, options = {}) => {
  try {
    const client = createClient(apiKey);

    const {
      model = "sonar",
      maxResults = 5,
      includeImages = false,
      includeVideos = false,
    } = options;

    const requestBody = {
      model: model,
      messages: [
        {
          role: "system",
          content:
            "You are a helpful assistant that provides accurate, up-to-date information from web search results. Be precise and include relevant details.",
        },
        {
          role: "user",
          content: query,
        },
      ],
      max_tokens: 1000,
      temperature: 0.2,
      top_p: 0.9,
      search_domain_filter: options.searchDomainFilter,
      return_images: includeImages,
      return_videos: includeVideos,
    };

    const response = await client.post("/chat/completions", requestBody);

    return {
      success: true,
      query: query,
      results: formatResults(response.data),
      rawResponse: response.data,
    };
  } catch (error) {
    console.error(
      "WebSearch Service Error:",
      error.response?.data || error.message
    );

    return {
      success: false,
      error: error.response?.data?.error?.message || error.message,
      statusCode: error.response?.status || 500,
    };
  }
};

/**
 * Perform multiple searches in parallel
 */
const batchSearch = async (apiKey, queries) => {
  const searchPromises = queries.map((query) => search(apiKey, query));
  return Promise.all(searchPromises);
};

/**
 * Get available models from Perplexity
 */
const getAvailableModels = () => {
  return [ "sonar"];
};

module.exports = {
  search,
  batchSearch,
  getAvailableModels,
};
