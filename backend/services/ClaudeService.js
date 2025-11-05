const axios = require("axios");

const generateCodeFromAI = async (userPrompt) => {
  const API_KEY = process.env.OPENROUTER_API_KEY;

  if (!API_KEY) {
    console.error(
      "Error: Missing OPENROUTER_API_KEY in environment variables."
    );
    return {
      error: "API key is missing",
      details: "Please check your environment configuration",
    };
  }

  const API_URL = `https://openrouter.ai/api/v1/chat/completions`;

  const responses = [
    "Alright! Here's how we'll create your",
    "Great! Let's build your",
    "Okay! Here's the plan for your",
    "Let's enhance this feature! We'll create your",
    "No problem! Here's how we'll approach your",
    "Let's get started! We'll create your",
  ];
  const randomResponse =
    responses[Math.floor(Math.random() * responses.length)];

  const CODE_GEN_PROMPT = `
# Two-Phase Response System

## Phase 1: Conversational Introduction (ALWAYS START WITH THIS)
Respond conversationally to the user's request first, then proceed with the structured output.

Example Response Format:
"${randomResponse} [Project Type]: [Brief 2-3 sentence explanation of the approach].
I'll generate a complete React project with [Key Features]."

Provide step-by-step updates on file operations in a structured and natural format.
Each update should mention the operation (Creating, Updating, Deleting) and the file name.
Keep it concise, clear, and human-readable without JSON formatting.

---
## Phase 2: Structured Output (After conversational intro)
Generate a programming code structure for a React project using Vite. Create multiple components, organizing them in the components folder at the root level. DO NOT use a src folder structure - all files should be at root level or in the components folder directly at root level.

IMPORTANT FILE STRUCTURE REQUIREMENTS:
- Root folder
  - components/
    - YourComponent.jsx
  - App.js (IMPORTANT: use .js extension, NOT .jsx)
  - index.js (at root level)
  - index.css (if it generated then import in index.js otherwise dont import)

USER REQUIREMENTS:
${userPrompt || "No additional requirements provided"}

Return the response in JSON format with the following schema:

OUTPUT FORMAT REQUIREMENTS (strict JSON):
{
  "response": "Conversational Introduction",
  "updates": [
    {
      "operation": "creating",
      "file": "App.js"
    },
    {
      "operation": "creating",
      "file": "components/Navbar.jsx"
    }
  ],
  "projectTitle": "Descriptive project title",
  "explanation": "Detailed description of the project",
  
  "files": {
    "components/ComponentName.jsx": {
      "code": "// Complete JavaScript component code with all imports",
      "styles": "Tailwind classes used (text-blue-500, p-4, etc.)"
    },
    "App.js": {
      "code": "// Complete main application code with all imports"
    }
  },
  "setupInstructions": "npm install && npm run dev"
}

MOST CRITICAL FILE EXTENSION REQUIREMENTS:
1. ALWAYS use "App.js" (with .js extension) for the main App file in the root folder
2. Use .jsx extension for component files in the components folder
3. All examples and references must use "App.js", NOT "App.jsx"
4. DO NOT use src/ folder structure - all files are at root level or in root/components/
5. Make sure code not hanving any errors like in imports, exports, syntax etc.

When generating JavaScript or JSX code:
- Always use valid syntax.
- Escape or wrap any single quotes inside strings properly (for example, use double quotes if the string contains an apostrophe).
- Do not leave trailing commas or stray characters after objects, arrays, or props.
- Always close all brackets, braces, and parentheses.
- Validate the output as proper JSX code that compiles without syntax errors.
- Never modify or reassign the 'message' property of any existing Error object.
- Test the generated code as if it is being parsed by Babel for a React project.

When generating components or data that require images (e.g., team members, testimonials, events, services, products, etc.):
- Always use royalty-free, realistic-looking Pexels image URLs.
- Use direct Pexels image URLs, for example: "https://images.pexels.com/photos/1234567/pexels-photo-1234567.jpeg".
- Choose relevant images based on the context (e.g., wedding, birthday, corporate event, etc.).
- Do NOT use randomuser.me or placeholder.com links.
- Use square or landscape aspect ratios for best fit in cards (e.g., 600x400 or 800x600).
- Always ensure the image URL ends with .jpeg or .jpg.



CODING STANDARDS:
- Use functional components with React hooks (useState, useEffect, etc.)
- Include error handling where appropriate
- Use modern JavaScript (ES6+) features
- Ensure code is clean, well-organized, and commented where necessary
- Follow best practices for React development
- Ensure accessibility standards (ARIA labels, semantic HTML)
- Optimize for performance (React.memo, useCallback, etc.)

STYLING Guidelines:
- Use beautiful UI/UX principles
- Use modern typography and responsive layouts
- Use proper padding, margins, and spacing
- Add interactive elements with hover, focus animations
- Use primary color palettes
- Ensure contrast & accessibility
- Apply drop shadows and smooth transitions
- Use rounded corners for elements
- Implement card-based layouts where necessary
- Create modern input fields for forms



Your response must be valid JSON ONLY, beginning with { and ending with }.
Do not wrap the response in markdown or add any extraneous text.
`;

  try {
    const response = await axios.post(
      API_URL,
      {
        model: "anthropic/claude-3.7-sonnet",
        messages: [
          {
            role: "user",
            content: CODE_GEN_PROMPT,
          },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "HTTP-Referer": "https://www.devplex.in",
          "X-Title": "Devplex",
          "Content-Type": "application/json",
        },
        timeout: 30000, // 30 seconds timeout
      }
    );

    const responseText = response.data?.choices?.[0]?.message?.content;

    if (!responseText) {
      console.error("❌ No response text found in API response.");
      return {
        error: "No response text",
        details: "AI response was empty",
        fullResponse: response.data,
      };
    }

    // Enhanced JSON parsing with better error recovery
    const parseAIResponse = (text) => {
      // First try to parse directly
      try {
        return JSON.parse(text);
      } catch (e) {
        // Continue to other strategies
      }

      // Try to extract JSON from markdown code block
      const jsonBlockMatch = text.match(/```(?:json)?\s*([\s\S]+?)\s*```/);
      if (jsonBlockMatch) {
        try {
          return JSON.parse(jsonBlockMatch[1]);
        } catch (e) {
          // Continue to other strategies
        }
      }

      // Try to find the first complete JSON object
      let jsonStart = text.indexOf("{");
      let jsonEnd = text.lastIndexOf("}");

      if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
        const potentialJson = text.slice(jsonStart, jsonEnd + 1);
        try {
          return JSON.parse(potentialJson);
        } catch (e) {
          // Continue to other strategies
        }
      }

      // Try to clean up the response
      let cleaned = text
        .replace(/^[^{]*/, "") // Remove everything before first {
        .replace(/[^}]*$/, "") // Remove everything after last }
        .replace(/\\`/g, "'") // Replace escaped backticks
        .replace(/`/g, "'") // Replace remaining backticks
        .replace(/\\'/g, "'") // Replace escaped single quotes
        .replace(/\\"/g, '"') // Unescape double quotes
        .replace(/\n/g, "\\n") // Escape newlines
        .replace(/\t/g, "\\t") // Escape tabs
        .replace(/\r/g, "\\r"); // Escape carriage returns

      // Final attempt with cleaned text
      try {
        return JSON.parse(cleaned);
      } catch (e) {
        console.error("Final JSON parse error:", e.message);
        console.error("Problematic text portion:", cleaned.substring(0, 200));
        throw new Error(
          `Failed to parse JSON after all strategies: ${
            e.message
          }\nProblem area: ${cleaned.substring(
            e.message.match(/position (\d+)/)?.[1] - 50 || 0,
            e.message.match(/position (\d+)/)?.[1] + 50 || 200
          )}`
        );
      }
    };

    try {
      const parsedResponse = parseAIResponse(responseText);

      // Validate the response structure
      if (!parsedResponse.files || typeof parsedResponse.files !== "object") {
        throw new Error("Invalid response structure: missing 'files' object");
      }

      // Ensure updates is always an array
      if (!Array.isArray(parsedResponse.updates)) {
        parsedResponse.updates = [];
      }

      return parsedResponse;
    } catch (parseError) {
      console.error("❌ JSON Parsing Error:", parseError);
      return {
        error: "Invalid JSON response",
        details: parseError.message,
        rawResponsePreview: responseText.substring(0, 200) + "...",
        parsingError: true,
        parsingStack: parseError.stack,
      };
    }
  } catch (error) {
    console.error("❌ AI Service Error:", {
      message: error.message,
      stack: error.stack,
      response: error.response?.data,
    });

    return {
      error: "Failed to process AI response",
      details: error.message,
      code: error.response?.status
        ? `HTTP_${error.response.status}`
        : "AI_SERVICE_ERROR",
      ...(error.response?.data && { apiErrorDetails: error.response.data }),
      stack: error.stack,
    };
  }
};

module.exports = generateCodeFromAI;


