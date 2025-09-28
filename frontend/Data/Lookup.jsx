export default {
  DEFAULT_FILE: {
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
    react: "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.14.1",
    "react-scripts": "^5.0.1",
    "prop-types": "^15.8.1",
    tailwindcss: "^3.4.1",
    autoprefixer: "^10.4.14",
    postcss: "^8.4.28",
    uuid4: "^2.0.3",
    "date-fns": "^3.3.0",
    "tailwind-merge": "^2.4.0",
    "tailwindcss-animate": "^1.0.7",
    "lucide-react": "latest",
    firebase: "^11.1.0",
    "@google/generative-ai": "^0.21.0",
    "framer-motion": "^10.16.4",
  },
};

