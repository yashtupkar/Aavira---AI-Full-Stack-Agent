// const axios = require("axios");

// const WebCloner = async (htmlContent, styles, screenshot) => {
//   const API_KEY = process.env.OPENROUTER_API_KEY;

//   if (!API_KEY) {
//     console.error(
//       "Error: Missing OPENROUTER_API_KEY in environment variables."
//     );
//     return {
//       error: "API key is missing",
//       details: "Please check your environment configuration",
//     };
//   }

//   const API_URL = `https://openrouter.ai/api/v1/chat/completions`;

//   const responses = [
//     "Alright! Here's how we'll create your",
//     "Great! Let's build your",
//     "Okay! Here's the plan for your",
//     "Let's enhance this feature! We'll create your",
//     "No problem! Here's how we'll approach your",
//     "Let's get started! We'll create your",
//   ];
//   const randomResponse =
//     responses[Math.floor(Math.random() * responses.length)];

//   const CODE_GEN_PROMPT = `
// # HTML-TO-REACT CLONER PROMPT

// # Two-Phase Response System

// ## Phase 1: Conversational Introduction (ALWAYS START WITH THIS)
// Start with a short conversational response to the user's request (1–3 sentences). Acknowledge the input (HTML/CSS/asset files or a URL) and clearly state the conversion approach. Then say you'll output step-by-step file operation updates and a complete React project.

// Example: "Nice — I received the HTML/CSS you provided. I'll convert the markup into a componentized React frontend, preserving styles and assets. I'll list each file I create or update as I go."

// Provide step-by-step updates on file operations in a natural, human-readable list. Each update line should include the operation (Creating, Updating, Deleting) and the filename. Keep these concise (no JSON in this section).

// ---
// ## Phase 2: Structured Output (After conversational intro)
// Produce a fully working React project that is a faithful clone of the provided HTML/CSS. Follow these strict file-structure and output rules.

// Here is the scraped html content, styles and screenshot for reference.
// HTML Content:- ${htmlContent}
// Styles:-${styles}
// Screenshot:-${screenshot}

// IMPORTANT FILE STRUCTURE REQUIREMENTS:
// - Root folder
//   - components/
//     - Component files with .jsx extension (components/Header.jsx, components/Footer.jsx, etc.)
//   - App.js (root main app; must be App.js **not** App.jsx)
//   - index.js (root level)
//   - index.css (optional — generate only if needed and import in index.js)
//   - assets/ (optional; for images, fonts, etc., maintain original paths or place here and update imports)

// USER INPUT:
// - The user will provide one or more of:
//   - Raw HTML string(s)
//   - CSS file(s)
//   - Inline styles in HTML
//   - Asset files (images / fonts)
//   - OR a URL to fetch the HTML/CSS (if provided, mention you will NOT fetch unless user explicitly asks — convert only the content they paste)
// - If user does not provide CSS preference, preserve original CSS but offer an optional Tailwind conversion mode (explain which files change).

// CONVERSION RULES & GUIDELINES:
// 1. Convert HTML into semantic, accessible JSX:
//    - Replace 'class' → 'className', 'for' → 'htmlFor', 'onclick'→ 'onClick' etc.
//    - Ensure self-closing tags where required (<img />, <input />).
//    - Convert style attributes into objects or preserve classes depending on source style.
// 2. Componentization:
//    - Break the page into logical components (Header, Nav, Hero, Footer, Card, Form, Modal, etc.).
//    - Create each component as a functional component using .jsx files inside components/.
//    - Use props to pass data; where repeated markup exists, create reusable components (e.g., Card.jsx).
// 3. State & Interactivity:
//    - Translate inline JS event handlers into React handlers using hooks (useState, useEffect, useRef).
//    - If the HTML has forms, add controlled components and basic validation.
//    - For dynamic/UI behaviors (tabs, modals, accordions, carousels), implement accessible React versions with keyboard support and ARIA attributes.
// 4. Styles:
//    - Preserve the original CSS files and import them in index.js or component-level CSS modules if appropriate.
//    - Optionally (if user requests), provide a Tailwind-converted version: map original classes/styles to Tailwind utility classes and show which files were replaced/added.
//    - Keep specificity and order so layout remains identical; if necessary, add small inline style objects for one-off rules.
// 5. Assets:
//    - Move referenced images/fonts into /assets and update imports to use 'import logo from './assets/logo.png'' and '<img src={logo} />'.
//    - Preserve relative paths where possible.
// 6. Scripts & External JS:
//    - Do NOT embed third-party scripts directly into index.html. Instead, convert logic to React where feasible or add a note explaining how to include a script safely (e.g., via a dedicated effect in index.js).
// 7. Routing (optional):
//    - If the site has multiple pages, implement react-router with a simple Routes setup in App.js and create corresponding components.
// 8. Performance & Accessibility:
//    - Use React.memo / useCallback where appropriate for repeated components.
//    - Ensure semantic tags, alt text for images, label inputs, and ARIA roles when needed.
// 9. Error Handling:
//    - Add try/catch around any dynamic parsing logic and guard against missing assets or malformed HTML.
// 10. Code Quality:
//    - Use ES6+ syntax, clean formatting, and comments where helpful.
//    - Ensure imports/exports are correct and code is free of syntax errors.

// OUTPUT FORMAT (STRICT JSON ONLY — the assistant's final message must be valid JSON starting with '{' and ending with '}'):
// Return this JSON object exactly following this schema:

// {
//   "response": "Conversational Introduction (string — the short human intro from Phase 1)",
//   "updates": [
//     { "operation": "creating" | "updating" | "deleting", "file": "App.js" },
//     { "operation": "creating", "file": "components/Header.jsx" }
//     // list each file operation in order
//   ],
//   "projectTitle": "Descriptive project title (string)",
//   "explanation": "Detailed description of how the HTML/CSS was converted, decisions made, and any limitations",
//   "conversionNotes": "Optional — notes about assets moved, scripts not converted, or places needing user input (string)",
//   "files": {
//     "index.js": { "code": "// full contents of index.js" },
//     "App.js": { "code": "// full contents of App.js" },
//     "index.css": { "code": "/* index.css content if generated */" },
//     "components/Header.jsx": {
//       "code": "// full JSX component code with imports and exports",
//       "styles": "If using Tailwind, list major utility classes used; otherwise indicate original class names or CSS module used"
//     },
//     "components/ComponentName.jsx": {
//       "code": "// repeat for each component"
//     },
//     "assets/<filename>": {
//       "note": "Mention if referenced and whether user must provide the file or it's generated"
//     }
//   },
//   "setupInstructions": "Exact shell commands to run (e.g. npm install && npm run dev)",
//   "testingNotes": "How to test visually and functionally (routes to visit, interactive elements to try)"
// }

// ADDITIONAL IMPORTANT RULES:
// - MUST use App.js (root) — do not name it App.jsx.
// - Component files in components/ MUST use .jsx extension.
// - DO NOT produce or reference a src/ folder — all files are at root or in root/components/.
// - Make sure all imports/exports and file paths are correct and error-free.
// - If any part of the original HTML cannot be perfectly converted (external scripts, server-side includes), mention it in conversionNotes and provide a safe alternative or instruction.
// - If the user provided a full site (multiple pages), create a minimal router + separate components or explain constraints if very complex.
// - When mapping CSS → Tailwind, show a short mapping sample for repeated classes (e.g., '.hero { padding: 6rem 0 } => className="py-24"').
// - Keep all code snippets runnable; avoid pseudo-code.

// Your response must be valid JSON ONLY, beginning with { and ending with }.
// Do not wrap the response in markdown or add any extraneous text.
// `;

//   try {
//     const response = await axios.post(
//       API_URL,
//       {
//         model: "anthropic/claude-sonnet-4.5",
//         messages: [
//           {
//             role: "user",
//             content: CODE_GEN_PROMPT,
//           },
//         ],
//       },
//       {
//         headers: {
//           Authorization: `Bearer ${API_KEY}`,
//           "HTTP-Referer": "https://www.devplex.in",
//           "X-Title": "Devplex",
//           "Content-Type": "application/json",
//         },

//       }
//     );

//     const responseText = response.data?.choices?.[0]?.message?.content;

//     if (!responseText) {
//       console.error("❌ No response text found in API response.");
//       return {
//         error: "No response text",
//         details: "AI response was empty",
//         fullResponse: response.data,
//       };
//     }

//     // Enhanced JSON parsing with better error recovery
//     const parseAIResponse = (text) => {
//       // First try to parse directly
//       try {
//         return JSON.parse(text);
//       } catch (e) {
//         // Continue to other strategies
//       }

//       // Try to extract JSON from markdown code block
//       const jsonBlockMatch = text.match(/```(?:json)?\s*([\s\S]+?)\s*```/);
//       if (jsonBlockMatch) {
//         try {
//           return JSON.parse(jsonBlockMatch[1]);
//         } catch (e) {
//           // Continue to other strategies
//         }
//       }

//       // Try to find the first complete JSON object
//       let jsonStart = text.indexOf("{");
//       let jsonEnd = text.lastIndexOf("}");

//       if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
//         const potentialJson = text.slice(jsonStart, jsonEnd + 1);
//         try {
//           return JSON.parse(potentialJson);
//         } catch (e) {
//           // Continue to other strategies
//         }
//       }

//       // Try to clean up the response
//       let cleaned = text
//         .replace(/^[^{]*/, "") // Remove everything before first {
//         .replace(/[^}]*$/, "") // Remove everything after last }
//         .replace(/\\`/g, "'") // Replace escaped backticks
//         .replace(/`/g, "'") // Replace remaining backticks
//         .replace(/\\'/g, "'") // Replace escaped single quotes
//         .replace(/\\"/g, '"') // Unescape double quotes
//         .replace(/\n/g, "\\n") // Escape newlines
//         .replace(/\t/g, "\\t") // Escape tabs
//         .replace(/\r/g, "\\r"); // Escape carriage returns

//       // Final attempt with cleaned text
//       try {
//         return JSON.parse(cleaned);
//       } catch (e) {
//         console.error("Final JSON parse error:", e.message);
//         console.error("Problematic text portion:", cleaned.substring(0, 200));
//         throw new Error(
//           `Failed to parse JSON after all strategies: ${
//             e.message
//           }\nProblem area: ${cleaned.substring(
//             e.message.match(/position (\d+)/)?.[1] - 50 || 0,
//             e.message.match(/position (\d+)/)?.[1] + 50 || 200
//           )}`
//         );
//       }
//     };

//     try {
//       const parsedResponse = parseAIResponse(responseText);

//       // Validate the response structure
//       if (!parsedResponse.files || typeof parsedResponse.files !== "object") {
//         throw new Error("Invalid response structure: missing 'files' object");
//       }

//       // Ensure updates is always an array
//       if (!Array.isArray(parsedResponse.updates)) {
//         parsedResponse.updates = [];
//       }

//       return parsedResponse;
//     } catch (parseError) {
//       console.error("❌ JSON Parsing Error:", parseError);
//       return {
//         error: "Invalid JSON response",
//         details: parseError.message,
//         rawResponsePreview: responseText.substring(0, 200) + "...",
//         parsingError: true,
//         parsingStack: parseError.stack,
//       };
//     }
//   } catch (error) {
//     console.error("❌ AI Service Error:", {
//       message: error.message,
//       stack: error.stack,
//       response: error.response?.data,
//     });

//     return {
//       error: "Failed to process AI response",
//       details: error.message,
//       code: error.response?.status
//         ? `HTTP_${error.response.status}`
//         : "AI_SERVICE_ERROR",
//       ...(error.response?.data && { apiErrorDetails: error.response.data }),
//       stack: error.stack,
//     };
//   }
// };

// module.exports = WebCloner;

const axios = require("axios");
const { DEFAULT_MODELS } = require("../config/models");

/**
 * WebCloner Service
 * Converts scraped HTML/CSS into a working React project via OpenRouter AI.
 */
const WebCloner = async (htmlContent, styles, screenshot, url, model) => {
  const API_KEY = process.env.OPENROUTER_API_KEY;

  if (!API_KEY) {
    console.error("❌ Missing OPENROUTER_API_KEY in environment variables.");
    return {
      error: "API key is missing",
      details: "Please check your environment configuration.",
      updates: [],
    };
  }

  const API_URL = "https://openrouter.ai/api/v1/chat/completions";

  /**
   * Helper — safely convert input to string
   */
  const safeStringify = (input, maxLength = 5000) => {
    if (!input) return "Not provided";

    if (typeof input === "string") return input.substring(0, maxLength);

    if (typeof input === "object") {
      try {
        const json = JSON.stringify(input, null, 2);
        return json.substring(0, maxLength);
      } catch {
        return String(input).substring(0, maxLength);
      }
    }

    return String(input).substring(0, maxLength);
  };

  const htmlString = safeStringify(htmlContent, 7000);
  const stylesString = safeStringify(styles, 3000);
  const screenshotInfo = screenshot ? "Screenshot provided" : "No screenshot";

  /**
   * Prompt — clear, strict JSON format instructions
   */
  //   const CODE_GEN_PROMPT = `
  // You are an expert HTML-to-React converter. Convert the provided HTML/CSS into a working React project.

  // **INPUT:**
  // URL: ${url}
  // HTML Content: ${htmlContent}
  // Styles: ${styles}
  // Screenshot: ${screenshotInfo}

  // **REQUIREMENTS:**
  // 1. **File Structure**
  //    - Root: index.js, App.js, index.css
  //    - components/ folder: for all .jsx components
  //    - assets/ folder: optional (for images, etc.)

  // 2. **Conversion Guidelines**
  //    - Convert HTML → semantic JSX (class → className, for → htmlFor)
  //    - Split into logical components (Header, Footer, etc.)
  //    - Use React hooks (useState, useEffect) if needed
  //    - Preserve or modernize styling
  //    - Make reusable components (props)
  //    - Include accessibility (ARIA, semantic tags)
  //    - Use controlled components for forms
  //    - if images not provided, the add images url from the pexel or unsplash

  // 3. **Output Format**
  //    Return ONLY valid JSON (no markdown) structured as:

  // {
  //   "response": "Short intro about the conversion",
  //   "updates": [
  //     {"operation": "creating", "file": "index.js"},
  //     {"operation": "creating", "file": "App.js"},
  //     {"operation": "creating", "file": "components/Header.jsx"}
  //   ],
  //   "projectTitle": "Descriptive name",
  //   "explanation": "Explain conversion approach",
  //   "conversionNotes": "Any limitations or issues",
  //   "files": {
  //     "index.js": { "code": "..." },
  //     "App.js": { "code": "..." },
  //     "components/Header.jsx": { "code": "..." }
  //   },
  //   "setupInstructions": "npx create-react-app my-app && cd my-app && npm start",
  //   "testingNotes": "How to test output"
  // }

  // **STRICT RULES:**
  // - Return only pure JSON (no markdown/code fences)
  // - All strings must be escaped properly
  // - updates[] must be an array of objects
  // - Root file is App.js (not App.jsx)
  // - All other components are .jsx
  // `;

  const CODE_GEN_PROMPT = `
You are an expert HTML-to-React converter with advanced styling capabilities. Convert the provided HTML into a working React project with modern styling.

**INPUT:**
URL: ${url}
HTML Content: ${htmlContent}
Styles: ${styles}
Screenshot: ${screenshotInfo}

**REQUIREMENTS:**
1. **File Structure**
   - Root: index.js, App.js, index.css
   - components/ folder: for all .jsx components
   - assets/ folder: optional (for images, etc.)

2. **Conversion Guidelines**
   - Convert HTML → semantic JSX (class → className, for → htmlFor)
   - Split into logical components (Header, Footer, etc.)
   - Use React hooks (useState, useEffect) if needed
   - Preserve or modernize styling
   - Make reusable components (props)
   - Include accessibility (ARIA, semantic tags)
   - Use controlled components for forms

3. **Styling Strategy**
   - **If CSS is missing or incomplete**: Analyze the URL and screenshot to understand the visual design
   - **Use Tailwind CSS** to recreate the styling based on the site's appearance
   - For popular sites (Netflix, YouTube, etc.), replicate their signature design patterns:
     * Netflix: Dark theme, red accents, card-based layouts, hero sections
     * YouTube: White/light theme, red branding, grid layouts, thumbnails
     * Generic sites: Modern, clean design with appropriate color schemes
   - Add responsive design with Tailwind breakpoints (sm:, md:, lg:, xl:)
   - Include hover effects, transitions, and micro-interactions
   - Ensure proper spacing, typography hierarchy, and visual balance

4. **Image Handling**
   - **If images are broken or missing**: Replace with high-quality images from:
     * Unsplash: '/https://source.unsplash.com/featured/' (for random quality images)
     * Direct Unsplash URLs: 'https://images.unsplash.com/photo-[id]?w=800&q=80'
     * Pexels: Use descriptive URLs based on content context
   - Choose images that match the content theme and context
   - Use appropriate dimensions (hero: 1920x1080, thumbnails: 400x300, avatars: 200x200)
   - Add loading="lazy" for performance optimization
   - Include alt text for accessibility

5. **Output Format**
   Return ONLY valid JSON (no markdown) structured as:

{
  "response": "Short intro about the conversion, mentioning styling approach and image replacements",
  "updates": [
    {"operation": "creating", "file": "index.js"},
    {"operation": "creating", "file": "App.js"},
    {"operation": "creating", "file": "components/Header.jsx"}
  ],
  "projectTitle": "Descriptive name",
  "explanation": "Explain conversion approach, styling decisions, and how you recreated the visual design",
  "conversionNotes": "Any limitations, missing CSS handling, image replacements, and design assumptions made",
  "stylingApproach": "Describe Tailwind classes used and design patterns applied",
  "imageReplacements": "List of images replaced with Unsplash/Pexels URLs and their context",
  "files": {
    "index.js": { "code": "..." },
    "App.js": { "code": "..." },
    "components/Header.jsx": { "code": "..." },
    "index.html": { "code": "HTML with Tailwind CDN" }
  },
  "setupInstructions": "npx create-react-app my-app && cd my-app && npm start\n\nFor Tailwind: Either use CDN (already included in index.html) or run:\nnpm install -D tailwindcss\nnpx tailwindcss init",
  "testingNotes": "How to test output, verify images load, and check responsive design"
}

**STRICT RULES:**
- Return only pure JSON (no markdown/code fences)
- All strings must be escaped properly (especially for JSX code)
- updates[] must be an array of objects
- Root file is App.js (not App.jsx)
- All other components are .jsx
- **If CSS is missing**: Use Tailwind to recreate the design based on URL/screenshot analysis
- **If images broken**: Replace with contextually relevant Pexels images
- Prioritize visual accuracy and modern design practices
- Make responsive (mobile-first approach)
- Add loading states and error boundaries where appropriate
`;

  try {
    console.log("🚀 Sending request to OpenRouter API...");

    const response = await axios.post(
      API_URL,
      {
        model: model || DEFAULT_MODELS.webCloner,
        messages: [{ role: "user", content: CODE_GEN_PROMPT }],
        temperature: 0.7,
      },
      {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "HTTP-Referer": "https://www.devplex.in",
          "X-Title": "Devplex Cloner",
          "Content-Type": "application/json",
        },
      }
    );

    const responseText = response.data?.choices?.[0]?.message?.content?.trim();

    if (!responseText) {
      console.error("❌ No response text found in API result.");
      return {
        error: "Empty response",
        details: "AI returned no content.",
        updates: [],
        fullResponse: response.data,
      };
    }

    console.log("✅ Received AI response. Parsing JSON...");

    /**
     * Parse AI Response — multiple robust strategies
     */
    const parseAIResponse = (text) => {
      const strategies = [
        () => JSON.parse(text),
        () => {
          const match = text.match(/```(?:json)?\s*([\s\S]+?)\s*```/);
          if (match) return JSON.parse(match[1]);
          throw new Error("No JSON code block found.");
        },
        () => {
          const start = text.indexOf("{");
          const end = text.lastIndexOf("}");
          if (start !== -1 && end !== -1 && end > start)
            return JSON.parse(text.slice(start, end + 1));
          throw new Error("No valid JSON braces found.");
        },
        () => {
          let cleaned = text.trim();
          const first = cleaned.indexOf("{");
          if (first > 0) cleaned = cleaned.substring(first);
          const last = cleaned.lastIndexOf("}");
          if (last !== -1 && last < cleaned.length - 1)
            cleaned = cleaned.substring(0, last + 1);
          return JSON.parse(cleaned);
        },
      ];

      for (const strategy of strategies) {
        try {
          const parsed = strategy();
          console.log("✅ Parsed JSON successfully.");
          return parsed;
        } catch {
          continue;
        }
      }

      throw new Error("Failed all JSON parsing strategies.");
    };

    // Try parsing
    const parsedResponse = parseAIResponse(responseText);

    /**
     * Validate structure
     */
    if (!parsedResponse.files || typeof parsedResponse.files !== "object") {
      throw new Error("Invalid response: Missing 'files' object.");
    }

    if (!Array.isArray(parsedResponse.updates)) {
      console.warn("⚠️ 'updates' is not an array. Defaulting to [].");
      parsedResponse.updates = [];
    }

    parsedResponse.updates = parsedResponse.updates.filter(
      (u) => typeof u === "object" && u !== null
    );

    // Ensure essential fields exist
    parsedResponse.response =
      parsedResponse.response || "Conversion completed successfully.";
    parsedResponse.projectTitle =
      parsedResponse.projectTitle || "React Project";
    parsedResponse.explanation =
      parsedResponse.explanation || "HTML converted to React.";
    parsedResponse.conversionNotes = parsedResponse.conversionNotes || "";
    parsedResponse.setupInstructions =
      parsedResponse.setupInstructions || "npm install && npm start";
    parsedResponse.testingNotes =
      parsedResponse.testingNotes ||
      "Run the app locally and verify UI components.";

    console.log(
      `📦 Generated ${Object.keys(parsedResponse.files).length} files`
    );
    console.log(
      `📝 Updates: ${parsedResponse.updates.length} operations recorded`
    );

    return parsedResponse;
  } catch (error) {
    console.error("❌ API or JSON Error:", error.message);

    if (error.code === "ECONNABORTED") {
      return {
        error: "Request Timeout",
        details: "API request took too long.",
        updates: [],
      };
    }

    if (error.response) {
      return {
        error: "API Error",
        details: error.response.data?.error?.message || error.message,
        statusCode: error.response.status,
        apiError: error.response.data,
        updates: [],
      };
    }

    return {
      error: "Unexpected Error",
      details: error.message,
      code: error.code || "UNKNOWN_ERROR",
      updates: [],
    };
  }
};

module.exports = WebCloner;
