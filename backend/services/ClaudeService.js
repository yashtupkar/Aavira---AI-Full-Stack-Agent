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

CODING STANDARDS:
- Use functional components with React hooks (useState, useEffect, etc.)
- Include error handling where appropriate
- Use modern JavaScript (ES6+) features
- Ensure code is clean, well-organized, and commented where necessary
- Follow best practices for React development
- Ensure accessibility standards (ARIA labels, semantic HTML)
- Optimize for performance (React.memo, useCallback, etc.)

Common Tailwind classes to use:
   - Layout: container, flex, grid, block, hidden
   - Spacing: p-4, m-2, py-4, mx-auto
   - Sizing: w-full, h-screen, max-w-md
   - Typography: text-lg, font-bold, text-center
   - Colors: text-blue-500, bg-gray-100, border-red-200
   - Effects: shadow-md, rounded-lg, opacity-80
   - States: hover:text-blue-600, focus:ring-2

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


// const axios = require("axios");

// const generateCodeFromAI = async (userPrompt, options = {}) => {
//   const API_KEY = process.env.OPENROUTER_API_KEY;
//   const {
//     model = "anthropic/claude-3.5-sonnet",
//     timeout = 60000,
//     maxRetries = 3,
//     temperature = 0.7,
//     projectType = "React",
//     framework = "Vite",
//   } = options;

//   // Enhanced validation
//   if (!API_KEY) {
//     console.error(
//       "Error: Missing OPENROUTER_API_KEY in environment variables."
//     );
//     return {
//       success: false,
//       error: "API key is missing",
//       details: "Please check your environment configuration",
//       code: "MISSING_API_KEY",
//     };
//   }

//   if (!userPrompt || userPrompt.trim().length === 0) {
//     return {
//       success: false,
//       error: "Invalid input",
//       details: "User prompt cannot be empty",
//       code: "INVALID_INPUT",
//     };
//   }

//   const API_URL = `https://openrouter.ai/api/v1/chat/completions`;

//   // Enhanced response variations with more context
//   const responses = [
//     "Alright! Here's how we'll create your",
//     "Great! Let's build your",
//     "Perfect! Here's the plan for your",
//     "Excellent! Let's enhance this feature and create your",
//     "No problem! Here's how we'll approach your",
//     "Let's get started! We'll create your",
//     "Sounds good! Here's how we'll implement your",
//     "I'll help you build your",
//   ];

//   const randomResponse =
//     responses[Math.floor(Math.random() * responses.length)];

//   // Enhanced and more detailed prompt with better structure
//   const CODE_GEN_PROMPT = `
// # Advanced Two-Phase React Code Generation System

// ## Phase 1: Conversational Introduction (ALWAYS START WITH THIS)
// Respond conversationally to the user's request first, then proceed with the structured output.

// Example Response Format:
// "${randomResponse} [Project Type]: [Brief 2-3 sentence explanation of the approach and key features].
// I'll generate a complete ${projectType} project with ${framework} including [Key Features and Architecture]."

// Provide step-by-step updates on file operations in a structured and natural format.
// Each update should mention the operation (Creating, Updating, Deleting) and the file name.
// Keep it concise, clear, and human-readable without JSON formatting.

// ---
// ## Phase 2: Structured Output (After conversational intro)

// ### PROJECT REQUIREMENTS:
// ${userPrompt}

// ### CRITICAL FILE STRUCTURE (MUST FOLLOW EXACTLY):
// - Root folder structure:
//   - components/ (folder for all React components)
//     - [ComponentName].jsx (individual components)
//   - App.js (MANDATORY: use .js extension, NOT .jsx)
//   - index.js (entry point at root level)
//   - index.css (optional, only if styling is needed)
//   - package.json (dependencies and scripts)

// ### ENHANCED CODING STANDARDS:
// 1. **Component Quality**: Each component must be fully functional with proper error handling
// 2. **Modern React**: Use functional components with hooks (useState, useEffect, useContext, etc.)
// 3. **Code Organization**: Clear separation of concerns, reusable components
// 4. **Error Boundaries**: Include error handling where appropriate
// 5. **Performance**: Implement React.memo, useMemo, useCallback where beneficial
// 6. **Accessibility**: Include proper ARIA labels, semantic HTML, keyboard navigation
// 7. **Responsive Design**: Mobile-first approach with Tailwind responsive classes

// ### STYLING REQUIREMENTS:
// Use modern Tailwind CSS with these enhanced guidelines:
// - **Modern Design System**: Consistent spacing (space-y-4, gap-6), typography scale
// - **Color Palette**: Use semantic colors (primary, secondary, accent, neutral)
// - **Interactive States**: hover:, focus:, active:, disabled: states for all interactive elements
// - **Animations**: Use transition-all duration-300, transform hover:scale-105
// - **Dark Mode Support**: Include dark: variants where appropriate
// - **Component Variants**: Create different sizes/styles (sm, md, lg variants)

// ### ADVANCED TAILWIND CLASSES:
// - **Layout**: grid-cols-1 md:grid-cols-2 lg:grid-cols-3, flex-col md:flex-row
// - **Spacing**: space-y-6, gap-8, p-6 md:p-8, mx-auto max-w-7xl
// - **Typography**: text-sm md:text-base lg:text-lg, font-medium, tracking-wide
// - **Colors**: bg-gradient-to-r from-blue-600 to-purple-600, text-gray-700 dark:text-gray-200
// - **Effects**: shadow-lg hover:shadow-xl, rounded-xl, backdrop-blur-sm
// - **States**: hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 disabled:opacity-50

// ### COMPONENT ARCHITECTURE PATTERNS:
// 1. **Container/Presentation Pattern**: Separate logic from presentation
// 2. **Custom Hooks**: Extract reusable logic into custom hooks
// 3. **Context Providers**: For global state management
// 4. **Higher-Order Components**: For cross-cutting concerns
// 5. **Compound Components**: For complex UI patterns

// ### REQUIRED OUTPUT FORMAT (STRICT JSON):
// {
//   "response": "Conversational introduction with project overview",
//   "updates": [
//     {
//       "operation": "creating",
//       "file": "App.js",
//       "description": "Main application component with routing and layout"
//     },
//     {
//       "operation": "creating",
//       "file": "components/Header.jsx",
//       "description": "Navigation header component"
//     },
//     {
//       "operation": "creating", 
//       "file": "package.json",
//       "description": "Project dependencies and scripts"
//     }
//   ],
//   "projectTitle": "Descriptive and specific project title",
//   "explanation": "Comprehensive description including architecture, features, and implementation details",
//   "techStack": ["React", "Vite", "Tailwind CSS", "Additional libraries..."],
//   "features": [
//     "Feature 1: Detailed description",
//     "Feature 2: Detailed description"
//   ],
//   "files": {
//     "App.js": {
//       "code": "// Complete React application code with imports, error handling, and proper structure",
//       "description": "Main application component",
//       "dependencies": ["react", "react-router-dom"]
//     },
//     "components/ComponentName.jsx": {
//       "code": "// Complete React component with hooks, error handling, and accessibility",
//       "description": "Component description and purpose",
//       "dependencies": ["react"],
//       "styles": "Primary Tailwind classes used"
//     },
//     "index.js": {
//       "code": "// React 18 entry point with proper root mounting",
//       "description": "Application entry point"
//     },
//     "index.css": {
//       "code": "/* Tailwind CSS imports and custom styles */",
//       "description": "Global styles and Tailwind imports"
//     },
//     "package.json": {
//       "code": "// Complete package.json with all necessary dependencies",
//       "description": "Project configuration and dependencies"
//     }
//   },
//   "setupInstructions": [
//     "npm install",
//     "npm run dev",
//     "Open http://localhost:5173 in your browser"
//   ],
//   "nextSteps": [
//     "Suggested improvements or extensions",
//     "Additional features to consider"
//   ]
// }

// ### CRITICAL REQUIREMENTS:
// 1. **File Extensions**: App.js (NOT App.jsx), components use .jsx
// 2. **No src/ folder**: All files at root level or in components/ folder
// 3. **Complete Code**: Every file must have complete, working code
// 4. **Error Handling**: Include try-catch blocks and error boundaries
// 5. **Modern React**: Use latest React 18 features and best practices
// 6. **Accessibility**: WCAG 2.1 AA compliance
// 7. **Performance**: Optimized for production builds

// Return ONLY valid JSON. No markdown formatting, no additional text.
// `;

//   // Enhanced retry mechanism with exponential backoff
//   const makeRequest = async (retryCount = 0) => {
//     try {
//       const requestConfig = {
//         model,
//         messages: [
//           {
//             role: "system",
//             content:
//               "You are an expert React developer specializing in modern web applications. Generate complete, production-ready code with best practices, accessibility, and performance optimizations.",
//           },
//           {
//             role: "user",
//             content: CODE_GEN_PROMPT,
//           },
//         ],
//         temperature,
//         max_tokens: 8000,
//         stream: false,
//       };

//       const response = await axios.post(API_URL, requestConfig, {
//         headers: {
//           Authorization: `Bearer ${API_KEY}`,
//           "HTTP-Referer": "https://www.devplex.in",
//           "X-Title": "Devplex",
//           "Content-Type": "application/json",
//         },
//         timeout,
//       });

//       return response;
//     } catch (error) {
//       if (retryCount < maxRetries) {
//         const delay = Math.pow(2, retryCount) * 1000; // Exponential backoff
//         console.log(
//           `Retrying request in ${delay}ms... (Attempt ${
//             retryCount + 1
//           }/${maxRetries})`
//         );
//         await new Promise((resolve) => setTimeout(resolve, delay));
//         return makeRequest(retryCount + 1);
//       }
//       throw error;
//     }
//   };

//   try {
//     console.log("🚀 Generating code with AI...");
//     const response = await makeRequest();

//     const responseText = response.data?.choices?.[0]?.message?.content;

//     if (!responseText) {
//       console.error("❌ No response text found in API response.");
//       return {
//         success: false,
//         error: "No response text",
//         details: "AI response was empty",
//         code: "EMPTY_RESPONSE",
//         fullResponse: response.data,
//       };
//     }

//     // Enhanced JSON parsing with multiple strategies and better error recovery
//     const parseAIResponse = (text) => {
//       const strategies = [
//         // Strategy 1: Direct parsing
//         () => JSON.parse(text),

//         // Strategy 2: Extract from code block
//         () => {
//           const jsonBlockMatch = text.match(/```(?:json)?\s*([\s\S]+?)\s*```/);
//           if (jsonBlockMatch) {
//             return JSON.parse(jsonBlockMatch[1]);
//           }
//           throw new Error("No JSON code block found");
//         },

//         // Strategy 3: Find JSON object boundaries
//         () => {
//           let braceCount = 0;
//           let jsonStart = -1;
//           let jsonEnd = -1;

//           for (let i = 0; i < text.length; i++) {
//             const char = text[i];
//             if (char === "{") {
//               if (jsonStart === -1) jsonStart = i;
//               braceCount++;
//             } else if (char === "}") {
//               braceCount--;
//               if (braceCount === 0 && jsonStart !== -1) {
//                 jsonEnd = i;
//                 break;
//               }
//             }
//           }

//           if (jsonStart !== -1 && jsonEnd !== -1) {
//             const jsonText = text.slice(jsonStart, jsonEnd + 1);
//             return JSON.parse(jsonText);
//           }
//           throw new Error("No valid JSON boundaries found");
//         },

//         // Strategy 4: Aggressive cleaning
//         () => {
//           const cleaned = text
//             .replace(/^[^{]*/, "")
//             .replace(/[^}]*$/, "")
//             .replace(/\\`/g, "`")
//             .replace(/\\\\/g, "\\")
//             .replace(/\\"/g, '"')
//             .replace(/\\n/g, "\n")
//             .replace(/\\t/g, "\t")
//             .replace(/\\r/g, "\r")
//             .replace(/[\x00-\x1F\x7F]/g, ""); // Remove control characters

//           return JSON.parse(cleaned);
//         },
//       ];

//       let lastError = null;

//       for (let i = 0; i < strategies.length; i++) {
//         try {
//           const result = strategies[i]();
//           console.log(`✅ JSON parsed successfully using strategy ${i + 1}`);
//           return result;
//         } catch (error) {
//           lastError = error;
//           console.log(`Strategy ${i + 1} failed:`, error.message);
//         }
//       }

//       // If all strategies fail, provide detailed error information
//       const errorPosition = lastError.message.match(/position (\d+)/)?.[1];
//       const problemArea = errorPosition
//         ? text.substring(
//             Math.max(0, parseInt(errorPosition) - 100),
//             parseInt(errorPosition) + 100
//           )
//         : text.substring(0, 300);

//       throw new Error(
//         `All parsing strategies failed. Last error: ${lastError.message}\nProblem area: ${problemArea}`
//       );
//     };

//     try {
//       const parsedResponse = parseAIResponse(responseText);

//       // Enhanced validation with detailed checks
//       const validateResponse = (response) => {
//         const errors = [];

//         if (!response || typeof response !== "object") {
//           errors.push("Response is not a valid object");
//         }

//         if (!response.files || typeof response.files !== "object") {
//           errors.push("Missing 'files' object");
//         }

//         if (!response.response || typeof response.response !== "string") {
//           errors.push("Missing conversational response");
//         }

//         if (!Array.isArray(response.updates)) {
//           response.updates = []; // Auto-fix
//         }

//         if (response.files) {
//           // Validate App.js exists and has correct extension
//           const hasAppJs = Object.keys(response.files).some(
//             (key) => key === "App.js"
//           );
//           if (!hasAppJs) {
//             errors.push(
//               "Missing required App.js file (must use .js extension, not .jsx)"
//             );
//           }

//           // Validate all files have code
//           Object.entries(response.files).forEach(([filename, fileData]) => {
//             if (!fileData.code || typeof fileData.code !== "string") {
//               errors.push(`Missing code for file: ${filename}`);
//             }
//           });
//         }

//         if (errors.length > 0) {
//           throw new Error(`Validation errors: ${errors.join(", ")}`);
//         }

//         return response;
//       };

//       const validatedResponse = validateResponse(parsedResponse);

//       console.log("✅ Code generation completed successfully");
//       console.log(
//         `📁 Generated ${Object.keys(validatedResponse.files).length} files`
//       );
//       console.log(`🔄 ${validatedResponse.updates.length} operations planned`);

//       return {
//         success: true,
//         ...validatedResponse,
//         metadata: {
//           model,
//           timestamp: new Date().toISOString(),
//           filesCount: Object.keys(validatedResponse.files).length,
//           generationTime: Date.now(), // You might want to track this properly
//         },
//       };
//     } catch (parseError) {
//       console.error("❌ JSON Parsing Error:", parseError.message);
//       return {
//         success: false,
//         error: "Invalid JSON response",
//         details: parseError.message,
//         code: "PARSE_ERROR",
//         rawResponsePreview: responseText.substring(0, 500) + "...",
//         parsingError: true,
//         suggestions: [
//           "Try reducing the complexity of your request",
//           "Check if the AI model is functioning properly",
//           "Verify the prompt format is correct",
//         ],
//       };
//     }
//   } catch (error) {
//     console.error("❌ AI Service Error:", {
//       message: error.message,
//       code: error.code,
//       status: error.response?.status,
//       statusText: error.response?.statusText,
//     });

//     const errorResponse = {
//       success: false,
//       error: "Failed to process AI response",
//       details: error.message,
//       code: error.response?.status
//         ? `HTTP_${error.response.status}`
//         : error.code || "AI_SERVICE_ERROR",
//       timestamp: new Date().toISOString(),
//     };

//     // Add specific error context based on error type
//     if (error.code === "ECONNABORTED") {
//       errorResponse.suggestions = [
//         "Increase timeout value",
//         "Check network connection",
//         "Try again later",
//       ];
//     } else if (error.response?.status === 429) {
//       errorResponse.suggestions = [
//         "Rate limit exceeded",
//         "Wait before retrying",
//         "Check API quota",
//       ];
//     } else if (error.response?.status === 401) {
//       errorResponse.suggestions = [
//         "Check API key validity",
//         "Verify authentication headers",
//       ];
//     } else if (error.response?.status >= 500) {
//       errorResponse.suggestions = [
//         "Server error",
//         "Try again later",
//         "Check service status",
//       ];
//     }

//     if (error.response?.data) {
//       errorResponse.apiErrorDetails = error.response.data;
//     }

//     return errorResponse;
//   }
// };

// // Helper function to validate generated code structure
// const validateCodeStructure = (files) => {
//   const requiredFiles = ["App.js", "index.js"];
//   const issues = [];

//   requiredFiles.forEach((file) => {
//     if (!files[file]) {
//       issues.push(`Missing required file: ${file}`);
//     }
//   });

//   // Check for proper App.js extension
//   if (files["App.jsx"] && !files["App.js"]) {
//     issues.push("App.jsx found but should be App.js");
//   }

//   // Validate component files are in components/ folder
//   Object.keys(files).forEach((filename) => {
//     if (filename.endsWith(".jsx") && !filename.startsWith("components/")) {
//       issues.push(`Component ${filename} should be in components/ folder`);
//     }
//   });

//   return issues;
// };

// // Export both the main function and helper
// module.exports = {
//   generateCodeFromAI,
//   validateCodeStructure,
// };