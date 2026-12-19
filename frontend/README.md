# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript and enable type-aware lint rules. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Auto Preview in WebContainer

- After dependencies are installed (or restored from cache), the dev server starts automatically and the preview iframe loads when ready.
- Package manager detection:
  - Uses `npm` if no lockfile is found
  - Uses `yarn` when `yarn.lock` is present
  - Uses `pnpm` when `pnpm-lock.yaml` is present
- Visual feedback:
  - Shows a “Starting development server...” overlay until the preview is ready
  - Terminal prints install logs and server status
- Error handling:
  - If auto-start fails, an error is printed along with the exact command to run manually (e.g., `npm run dev`, `yarn run dev`, or `pnpm run dev`)
- Manual control remains available via the terminal input at the bottom of the IDE.
