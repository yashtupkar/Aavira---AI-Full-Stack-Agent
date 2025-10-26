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
/**
 * Format the API response into a structured format
 */
const formatResults = (data) => {
  if (!data.choices || data.choices.length === 0) {
    return { answer: "No results found.", sources: [], images: [], videos: [] };
  }

  const message = data.choices[0].message;

  // Extract sources, images, and videos
  const sources = extractSources(data);
  const images = data.images || [];
  const videos = data.videos || [];

  return {
    answer: message.content,
    sources: sources,
    images: images,
    videos: videos,
    model: data.model,
    usage: data.usage,
  };
};

/**
 * Extract sources from the response
 */
const extractSources = (data) => {
  const sources = [];

  // Check if citations exist in the message
  const message = data.choices[0]?.message;
  
  if (message?.citations && Array.isArray(message.citations)) {
    return message.citations.map((citation, index) => ({
      title: citation.title || citation.name || `Source ${index + 1}`,
      url: citation.url,
      domain: citation.domain || (citation.url ? new URL(citation.url).hostname : 'Unknown'),
    }));
  }

  // Check for citations at root level
  if (data.citations && Array.isArray(data.citations)) {
    return data.citations.map((citation, index) => ({
      title: citation.title || citation.name || `Source ${index + 1}`,
      url: citation.url,
      domain: citation.domain || (citation.url ? new URL(citation.url).hostname : 'Unknown'),
    }));
  }

  // Fallback: Extract URLs from content
  const content = message?.content || "";
  const urlRegex = /\[(\d+)\]:\s*(https?:\/\/[^\s]+)|(?:^|\s)(https?:\/\/[^\s\)]+)/gm;
  const matches = [...content.matchAll(urlRegex)];

  matches.forEach((match, index) => {
    const url = match[2] || match[3];
    if (url) {
      try {
        const urlObj = new URL(url);
        sources.push({
          title: `Source ${index + 1}`,
          url: url,
          domain: urlObj.hostname,
        });
      } catch (error) {
        // Invalid URL, skip
      }
    }
  });

  return sources.length > 0 ? sources : [];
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
      includeImages = true,
      includeVideos = true,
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
