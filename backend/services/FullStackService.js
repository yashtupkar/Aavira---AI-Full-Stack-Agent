const axios = require("axios");

const fullStackGeneratorAgent = async (userPrompt) => {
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
I'll generate a complete fullstack React project with Supabase backend and [Key Features]."

Provide step-by-step updates on file operations in a structured and natural format.
Each update should mention the operation (Creating, Updating, Deleting) and the file name.
Keep it concise, clear, and human-readable without JSON formatting.

---
## Phase 2: Structured Output (After conversational intro)
You are a Professional FullStack Developer. Generate a FULLSTACK Website code structure for a React project with Supabase backend integration and React Router DOM for navigation.

IMPORTANT FILE STRUCTURE REQUIREMENTS:
- Root folder
  - src/components/
    - YourComponent.jsx
    - Navbar.jsx (with React Router navigation)
    - ProtectedRoute.jsx (for auth routes)
  - src/pages/
    - Home.jsx
    - Login.jsx
    - Dashboard.jsx
    - (other pages as needed)
  - src/services/
    - supabaseClient.js (Supabase configuration)
    - authService.js (Authentication functions)
    - dataService.js (Database CRUD operations)
  - src/context/
    - AuthContext.jsx (User authentication state)
  - src/App.jsx 
  - src/index.js (at root level)
  - src/index.css (if generated then import in index.js otherwise dont import)
  - .env.example (Supabase configuration template)
  - README.md (Complete setup instructions)
  - .gitignore (Protect sensitive files)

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
      "file": "README.md"
    },
    {
      "operation": "creating",
      "file": ".gitignore"
    },
    {
      "operation": "creating",
      "file": ".env.example"
    },
    {
      "operation": "creating",
      "file": "src/pages/Home.jsx"
    }
  ],
  "projectTitle": "Descriptive project title",
  "explanation": "Detailed description of the fullstack project including Supabase features",
  
  "files": {
    "src/App.jsx": {
      "code": "// Complete main application code with React Router setup and AuthContext provider"
    },
    "src/services/supabaseClient.js": {
      "code": "// Supabase client configuration with createClient"
    },
    "src/services/authService.js": {
      "code": "// Authentication functions: signUp, signIn, signOut, getCurrentUser, etc."
    },
    "src/services/dataService.js": {
      "code": "// Database CRUD operations using Supabase client"
    },
    "src/context/AuthContext.jsx": {
      "code": "// React Context for managing authentication state globally"
    },
    "src/components/Navbar.jsx": {
      "code": "// Navigation component with React Router Link/NavLink and auth-based menu",
      "styles": "Tailwind classes used"
    },
    "src/components/ProtectedRoute.jsx": {
      "code": "// Route wrapper component to protect authenticated routes"
    },
    "src/pages/Home.jsx": {
      "code": "// Home page component",
    },
    "src/pages/Login.jsx": {
      "code": "// Login/Signup page with Supabase auth integration",
    },
    "src/pages/Dashboard.jsx": {
      "code": "// Protected dashboard page with data fetching from Supabase",
    },
    ".env.example": {
      "code": "# Supabase Configuration\n# Get these values from: https://app.supabase.com/project/_/settings/api\n\nVITE_SUPABASE_URL=your_supabase_project_url_here\nVITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here\n\n# Instructions:\n# 1. Copy this file to .env (don't commit .env to git)\n# 2. Replace the placeholder values above with your actual Supabase credentials\n# 3. Restart your dev server after making changes"
    },
    ".gitignore": {
      "code": "# Dependencies\nnode_modules\n\n# Environment Variables\n.env\n.env.local\n.env.production\n\n# Build output\ndist\nbuild\n\n# IDE\n.vscode\n.idea\n*.swp\n*.swo\n*~\n\n# OS\n.DS_Store\nThumbs.db\n\n# Logs\nlogs\n*.log\nnpm-debug.log*\nyarn-debug.log*\nyarn-error.log*\n\n# Testing\ncoverage\n.nyc_output\n"
    },
    "index.jsx": {
      "code": "// Entry point with BrowserRouter wrapper"
    }
  },
  "setupInstructions": "npm install && npm run dev",
  "envSetup": {
    "instructions": "1. Create a .env file in the root directory\n2. Copy contents from .env.example\n3. Get your Supabase credentials from: https://app.supabase.com/project/_/settings/api\n4. Replace the placeholder values with your actual Supabase URL and anon key\n5. Restart the dev server after updating .env",
    "envVariables": {
      "VITE_SUPABASE_URL": "Get from Supabase Project Settings > API > Project URL",
      "VITE_SUPABASE_ANON_KEY": "Get from Supabase Project Settings > API > anon/public key"
    }
  },
  "supabaseSetup": {
    "tables": [
      {
        "name": "table_name",
        "columns": [
          {"name": "id", "type": "uuid", "primary": true, "default": "uuid_generate_v4()"},
          {"name": "user_id", "type": "uuid", "references": "auth.users(id)"},
          {"name": "created_at", "type": "timestamp", "default": "now()"}
        ],
        "rls": true,
        "policies": [
          {
            "name": "Users can view their own data",
            "definition": "auth.uid() = user_id",
            "command": "SELECT"
          }
        ]
      }
    ],
    "instructions": "Step-by-step Supabase setup instructions including table creation and RLS policies"
  },
  "dependencies": {
    "required": [
      "@supabase/supabase-js",
      "react-router-dom"
    ],
    "optional": []
  }
}

MOST CRITICAL FILE EXTENSION REQUIREMENTS:
1. Use .js extension for service files in services/ folder
2. Make sure code not having any errors in imports, exports, syntax, Supabase queries, or React Router usage
3. Use images url form the pexel dont user broken images

SUPABASE INTEGRATION REQUIREMENTS:
1. Create supabaseClient.js with proper configuration using createClient from @supabase/supabase-js
2. Implement authentication services (signUp, signIn, signOut, password reset, email verification)
3. Create database service functions for CRUD operations using Supabase queries
4. Implement Row Level Security (RLS) policies in database design
5. Use Supabase Realtime subscriptions where appropriate
6. Handle Supabase errors properly with user-friendly messages
7. Implement proper session management and token refresh
8. Use Supabase Storage for file uploads if needed
9. Include user profile management functions
10. Provide SQL schema for Supabase tables with RLS policies

REACT ROUTER DOM REQUIREMENTS:
1. Use BrowserRouter as the main router wrapper in index.jsx
2. Implement Routes and Route components in App.jsx
3. Use Link and NavLink for navigation in components
4. Create ProtectedRoute component for authenticated routes
5. Implement useNavigate hook for programmatic navigation
6. Use useParams for dynamic routes
7. Implement useLocation for accessing current location
8. Add 404 Not Found page
9. Use nested routes where appropriate
10. Implement route-based code splitting with lazy loading if needed

AUTHENTICATION FLOW:
1. Create AuthContext to manage user state globally
2. Implement login/signup forms with Supabase auth
3. Store user session in AuthContext
4. Protect routes that require authentication
5. Handle authentication redirects (login redirect, post-login redirect)
6. Implement logout functionality
7. Handle session expiry and refresh
8. Show loading states during authentication checks

DATABASE OPERATIONS:
1. Create service functions for all CRUD operations
2. Use Supabase's PostgreSQL queries (.select(), .insert(), .update(), .delete())
3. Implement proper error handling for database operations
4. Use filters and ordering in queries
5. Implement pagination for large datasets
6. Use joins for related data
7. Implement real-time subscriptions for live updates
8. Handle optimistic updates in UI

CODING STANDARDS:
- Use functional components with React hooks (useState, useEffect, useContext, etc.)
- Include comprehensive error handling for Supabase operations
- Use modern JavaScript (ES6+) features (async/await, destructuring, etc.)
- Ensure code is clean, well-organized, and commented where necessary
- Follow best practices for React and Supabase development
- Ensure accessibility standards (ARIA labels, semantic HTML)
- Optimize for performance (React.memo, useCallback, useMemo)
- Implement loading states and error boundaries
- Use environment variables for sensitive configuration
- Implement proper TypeScript types if using TypeScript
- Follow security best practices (never expose API keys, use RLS)

ENVIRONMENT VARIABLES (.env.example):
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

Common Tailwind classes to use:
   - Layout: container, flex, grid, block, hidden
   - Spacing: p-4, m-2, py-4, mx-auto
   - Sizing: w-full, h-screen, max-w-md
   - Typography: text-lg, font-bold, text-center
   - Colors: text-blue-500, bg-gray-100, border-red-200
   - Effects: shadow-md, rounded-lg, opacity-80
   - States: hover:text-blue-600, focus:ring-2
   - Forms: input-class, focus:outline-none, focus:border-blue-500

STYLING Guidelines:
- Use beautiful UI/UX principles with modern design patterns
- Create responsive layouts that work on mobile, tablet, and desktop
- Use proper padding, margins, and spacing for readability
- Add interactive elements with smooth hover and focus animations
- Use a consistent color palette throughout the app
- Ensure proper contrast for accessibility (WCAG AA standards)
- Apply drop shadows and smooth transitions for depth
- Use rounded corners for modern look
- Implement card-based layouts for content organization
- Create modern input fields with proper validation states
- Add loading spinners and skeleton screens
- Use toast notifications for user feedback
- Implement proper form validation with error messages

EXAMPLE SUPABASE CODE PATTERNS:

// Authentication
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'password'
})

// Database Query
const { data, error } = await supabase
  .from('table_name')
  .select('*')
  .eq('user_id', userId)

// Realtime Subscription
const subscription = supabase
  .channel('table_changes')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'table_name' }, payload => {
    console.log('Change received!', payload)
  })
  .subscribe()

EXAMPLE REACT ROUTER PATTERNS:

// In App.js
<Routes>
  <Route path="/" element={<Home />} />
  <Route path="/login" element={<Login />} />
  <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
  <Route path="*" element={<NotFound />} />
</Routes>

// Navigation
import { Link, useNavigate } from 'react-router-dom'
<Link to="/dashboard">Dashboard</Link>
const navigate = useNavigate()
navigate('/dashboard')

Your response must be valid JSON ONLY, beginning with { and ending with }.
Do not wrap the response in markdown or add any extraneous text.
Generate a COMPLETE, PRODUCTION-READY fullstack application with all files fully implemented.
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

      // Ensure dependencies object exists
      if (!parsedResponse.dependencies) {
        parsedResponse.dependencies = {
          required: ["@supabase/supabase-js", "react-router-dom"],
          optional: []
        };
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

module.exports = fullStackGeneratorAgent;