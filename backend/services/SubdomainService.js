const Project = require("../models/ProjectSchema");

class SubdomainService {
  /**
   * Validate subdomain format according to RFC 1123
   * - Lowercase alphanumeric and hyphens
   * - Max 63 characters
   * - Cannot start or end with hyphen
   */
  static validateSubdomain(subdomain) {
    if (!subdomain || typeof subdomain !== 'string') {
      return { valid: false, error: 'Subdomain is required' };
    }

    // RFC 1123: lowercase alphanumeric and hyphens, max 63 chars
    const subdomainRegex = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/;
    
    if (subdomain.length > 63) {
      return { valid: false, error: 'Subdomain must be 63 characters or less' };
    }

    if (subdomain.length < 1) {
      return { valid: false, error: 'Subdomain must be at least 1 character' };
    }

    if (!subdomainRegex.test(subdomain)) {
      return { 
        valid: false, 
        error: 'Subdomain can only contain lowercase letters, numbers, and hyphens. Cannot start or end with a hyphen.' 
      };
    }

    // Reserved subdomains
    const reserved = ['www', 'api', 'admin', 'mail', 'ftp', 'localhost', 'test', 'staging', 'dev', 'app'];
    if (reserved.includes(subdomain.toLowerCase())) {
      return { valid: false, error: `"${subdomain}" is a reserved subdomain` };
    }

    return { valid: true };
  }

  /**
   * Sanitize subdomain from user input
   * Converts to lowercase, removes invalid characters, handles spaces
   */
  static sanitizeSubdomain(input) {
    if (!input || typeof input !== 'string') {
      return '';
    }

    return input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\-\s]/g, '') // Remove invalid characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
      .replace(/^-+|-+$/g, '') // Remove leading/trailing hyphens
      .substring(0, 63); // Limit to 63 characters
  }

  /**
   * Check if subdomain is available (not already in use)
   */
  static async checkAvailability(subdomain, excludeSessionId = null) {
    try {
      const query = { 
        'deploymentMetadata.customSubdomain': subdomain.toLowerCase(),
        deploymentStatus: { $in: ['deployed', 'deploying'] }
      };

      // Exclude current project if updating
      if (excludeSessionId) {
        query.sessionId = { $ne: excludeSessionId };
      }

      const existingProject = await Project.findOne(query);
      
      return {
        available: !existingProject,
        message: existingProject 
          ? `Subdomain "${subdomain}" is already in use` 
          : `Subdomain "${subdomain}" is available`
      };
    } catch (error) {
      console.error('Error checking subdomain availability:', error);
      return {
        available: false,
        message: 'Error checking subdomain availability'
      };
    }
  }

  /**
   * Generate subdomain from project title
   */
  static generateSubdomain(projectTitle, sessionId = null) {
    if (!projectTitle || typeof projectTitle !== 'string') {
      return `project-${Date.now().toString(36)}`;
    }

    let baseSubdomain = this.sanitizeSubdomain(projectTitle);
    
    // If empty after sanitization, use fallback
    if (!baseSubdomain) {
      baseSubdomain = `project-${Date.now().toString(36)}`;
    }

    return baseSubdomain;
  }

  /**
   * Generate unique subdomain with conflict resolution
   * Tries base subdomain, then appends numbers if needed
   */
  static async generateUniqueSubdomain(projectTitle, sessionId = null) {
    const baseSubdomain = this.generateSubdomain(projectTitle, sessionId);
    
    // Check if base is available
    const baseCheck = await this.checkAvailability(baseSubdomain, sessionId);
    if (baseCheck.available) {
      return baseSubdomain;
    }

    // Try with numbers appended
    let counter = 1;
    let candidate = `${baseSubdomain}-${counter}`;
    let maxAttempts = 100;

    while (counter < maxAttempts) {
      const check = await this.checkAvailability(candidate, sessionId);
      if (check.available) {
        return candidate;
      }
      counter++;
      candidate = `${baseSubdomain}-${counter}`;
    }

    // Fallback to timestamp-based if all attempts fail
    return `${baseSubdomain}-${Date.now().toString(36)}`;
  }

  /**
   * Suggest alternative subdomains when conflict occurs
   */
  static async suggestAlternatives(subdomain, count = 3) {
    const suggestions = [];
    const base = subdomain.replace(/-\d+$/, ''); // Remove trailing numbers
    
    for (let i = 1; i <= count; i++) {
      const candidate = `${base}-${i}`;
      const check = await this.checkAvailability(candidate);
      if (check.available) {
        suggestions.push(candidate);
      }
    }

    // If not enough suggestions, add timestamp-based
    while (suggestions.length < count) {
      const timestamp = Date.now().toString(36);
      suggestions.push(`${base}-${timestamp}`);
    }

    return suggestions.slice(0, count);
  }
}

module.exports = SubdomainService;

