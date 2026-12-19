const fs = require("fs/promises");
const path = require("path");
const os = require("os");
const { exec } = require("child_process");
const { promisify } = require("util");
const JSZip = require("jszip");

const execAsync = promisify(exec);

const BASE_DEPENDENCIES = {
  react: "^18.2.0",
  "react-dom": "^18.2.0",
  "lucide-react": "^0.479.0",
  "framer-motion": "^12.6.3",
  axios: "^1.9.0",
  recharts: "^2.15.0",
  clsx: "^2.1.1",
  "tailwind-merge": "^3.2.0",
};

const BASE_DEV_DEPENDENCIES = {
  vite: "^5.4.11",
  "@vitejs/plugin-react": "^4.3.4",
  tailwindcss: "^3.4.14",
  postcss: "^8.4.47",
  autoprefixer: "^10.4.20",
};

async function ensureBuildCache() {
  const cacheDir = path.join(os.tmpdir(), "builder-vite-cache");
  const nodeModulesDir = path.join(cacheDir, "node_modules");

  try {
    await fs.access(nodeModulesDir);
    return cacheDir;
  } catch {
    await fs.mkdir(cacheDir, { recursive: true });
    const pkg = {
      name: "builder-cache",
      private: true,
      type: "module",
      dependencies: BASE_DEPENDENCIES,
      devDependencies: BASE_DEV_DEPENDENCIES,
    };
    await fs.writeFile(
      path.join(cacheDir, "package.json"),
      JSON.stringify(pkg, null, 2)
    );
    await execAsync("npm install --no-audit --no-fund", {
      cwd: cacheDir,
      timeout: 120000,
    });
    return cacheDir;
  }
}

function detectExtraImports(files = []) {
  const known = new Set([
    ...Object.keys(BASE_DEPENDENCIES),
    ...Object.keys(BASE_DEV_DEPENDENCIES),
    "react/jsx-runtime",
    "react-dom/client",
  ]);
  const extra = {};
  const importRegex = /import\s+(?:[\s\S]*?from\s+)?['"]([^./][^'"]*)['"]/g;

  for (const file of files) {
    if (!file?.code) continue;
    let m;
    while ((m = importRegex.exec(file.code)) !== null) {
      const pkg = m[1].startsWith("@")
        ? m[1].split("/").slice(0, 2).join("/")
        : m[1].split("/")[0];
      if (!known.has(pkg) && !extra[pkg]) {
        extra[pkg] = "latest";
      }
    }
  }
  return extra;
}

/**
 * Materializes a MongoDB Project's files into a temp Vite project,
 * builds `dist/`, and returns a ZIP Buffer ready for Netlify static deploy.
 */
async function buildProjectToZip(project) {
  const files = Array.isArray(project?.files) ? project.files : [];
  if (files.length === 0) {
    throw new Error("Project has no files to build and deploy.");
  }

  const buildDir = path.join(
    os.tmpdir(),
    `deploy-${project.sessionId || "proj"}-${Date.now()}`
  );
  await fs.mkdir(buildDir, { recursive: true });

  try {
    // Write all project files into buildDir
    const writtenFiles = new Set();
    for (const file of files) {
      if (!file?.filename) continue;
      const cleanName = file.filename.replace(/^\/+/, "");
      const destPath = path.join(buildDir, cleanName);
      await fs.mkdir(path.dirname(destPath), { recursive: true });
      await fs.writeFile(destPath, file.code || "", "utf8");
      writtenFiles.add(cleanName);
    }

    // Ensure entry file exists
    let entryFile = "index.js";
    if (writtenFiles.has("main.jsx")) entryFile = "main.jsx";
    else if (writtenFiles.has("src/main.jsx")) entryFile = "src/main.jsx";
    else if (writtenFiles.has("index.jsx")) entryFile = "index.jsx";
    else if (!writtenFiles.has("index.js") && writtenFiles.has("App.jsx")) {
      await fs.writeFile(
        path.join(buildDir, "index.jsx"),
        `import React from 'react';\nimport { createRoot } from 'react-dom/client';\nimport App from './App.jsx';\nimport './index.css';\ncreateRoot(document.getElementById('root')).render(<App />);\n`,
        "utf8"
      );
      entryFile = "index.jsx";
    } else if (writtenFiles.has("index.js")) {
      // Rename index.js -> index.jsx if it contains JSX so Vite parses it cleanly
      const idxCode = await fs.readFile(path.join(buildDir, "index.js"), "utf8");
      if (idxCode.includes("<App") || idxCode.includes("<React")) {
        await fs.writeFile(path.join(buildDir, "index.jsx"), idxCode, "utf8");
        entryFile = "index.jsx";
      }
    }

    if (!writtenFiles.has("index.css")) {
      await fs.writeFile(
        path.join(buildDir, "index.css"),
        `@tailwind base;\n@tailwind components;\n@tailwind utilities;\n`,
        "utf8"
      );
    }

    // Always write clean Vite + Tailwind configs for reliable build
    await fs.writeFile(
      path.join(buildDir, "index.html"),
      `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${(project.projectTitle || "Web App").replace(/</g, "")}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/${entryFile}"></script>
  </body>
</html>`,
      "utf8"
    );

    await fs.writeFile(
      path.join(buildDir, "vite.config.js"),
      `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({ plugins: [react()] });
`,
      "utf8"
    );

    await fs.writeFile(
      path.join(buildDir, "tailwind.config.js"),
      `export default {
  content: ["./index.html", "./**/*.{js,jsx,ts,tsx}", "!./node_modules/**"],
  theme: { extend: {} },
  plugins: [],
};
`,
      "utf8"
    );

    await fs.writeFile(
      path.join(buildDir, "postcss.config.js"),
      `export default { plugins: { tailwindcss: {}, autoprefixer: {} } };
`,
      "utf8"
    );

    const extraDeps = detectExtraImports(files);
    const hasExtraDeps = Object.keys(extraDeps).length > 0;

    await fs.writeFile(
      path.join(buildDir, "package.json"),
      JSON.stringify(
        {
          name: "generated-app",
          private: true,
          type: "module",
          scripts: { build: "vite build" },
          dependencies: { ...BASE_DEPENDENCIES, ...extraDeps },
          devDependencies: BASE_DEV_DEPENDENCIES,
        },
        null,
        2
      ),
      "utf8"
    );

    if (hasExtraDeps) {
      await execAsync("npm install --no-audit --no-fund", {
        cwd: buildDir,
        timeout: 120000,
      });
    } else {
      const cacheDir = await ensureBuildCache();
      await fs.symlink(
        path.join(cacheDir, "node_modules"),
        path.join(buildDir, "node_modules"),
        process.platform === "win32" ? "junction" : "dir"
      );
    }

    // Run Vite production build
    await execAsync("npx vite build", {
      cwd: buildDir,
      timeout: 120000,
    });

    const distDir = path.join(buildDir, "dist");
    const zip = new JSZip();

    async function addDirToZip(dir, relBase = "") {
      const entries = await fs.readdir(dir, { withFileTypes: true });
      for (const entry of entries) {
        const full = path.join(dir, entry.name);
        const rel = relBase ? `${relBase}/${entry.name}` : entry.name;
        if (entry.isDirectory()) {
          await addDirToZip(full, rel);
        } else {
          const buf = await fs.readFile(full);
          zip.file(rel, buf);
        }
      }
    }

    await addDirToZip(distDir);
    return await zip.generateAsync({ type: "nodebuffer" });
  } finally {
    await fs.rm(buildDir, { recursive: true, force: true }).catch(() => {});
  }
}

module.exports = { buildProjectToZip };
