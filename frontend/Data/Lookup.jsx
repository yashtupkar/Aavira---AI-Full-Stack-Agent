export default {
  DEFAULT_FILE: {
    "/index.js": {
      code: `import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './App.css';

const container = document.getElementById('root');
const root = createRoot(container);
root.render(<App />);`,
    },
    "/App.jsx": {
      code: `import React from 'react';

function App() {
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Welcome to Devplex
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Your project is being generated...
        </p>
      </div>
    </div>
  );
}

export default App;`,
    },
    "/public/index.html": {
      code: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My React App</title>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`,
    },

    "/App.css": {
      code: `@tailwind base;
@tailwind components;
@tailwind utilities;`,
    },
    "/tailwind.config.js": {
      code: `/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [],
};`,
    },
    "/postcss.config.js": {
      code: `/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
export default config;`,
    },
  },
  DEPENDENCY: {
    // Core React dependencies
    react: "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.14.1",
    "react-scripts": "^5.0.1",

    // Utility libraries
    "prop-types": "^15.8.1",
    uuid4: "^2.0.3",
    "date-fns": "^3.3.0",
    axios: "^1.6.0",

    // Styling dependencies
    tailwindcss: "^3.4.1",
    autoprefixer: "^10.4.14",
    postcss: "^8.4.28",
    "tailwind-merge": "^2.4.0",
    "tailwindcss-animate": "^1.0.7",

    // UI/UX libraries
    "lucide-react": "latest",
    "framer-motion": "^10.16.4",
    "react-icons": "^5.0.1",

    // Backend/API integrations
    "@supabase/supabase-js": "^2.39.0",
    firebase: "^11.1.0",
    "@google/generative-ai": "^0.21.0",

    // Form handling & validation
    "react-hook-form": "^7.49.0",
    zod: "^3.22.4",

    // State management (optional but useful)
    zustand: "^4.4.7",

    // Toast notifications
    "react-hot-toast": "^2.4.1",

    // Loading states
    "react-loading-skeleton": "^3.3.1",
  },
};
