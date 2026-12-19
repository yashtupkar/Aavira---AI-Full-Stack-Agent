<div>

# 🚀 Aavira — Agentic Full-Stack Website Builder
An AI-powered full-stack web application generator and browser-based IDE that plans, generates, patches, previews, and deploys production-ready applications from natural language prompts.

## Built With

<p>
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg" width="24" height="24" alt="Node.js" align="center" />
  <strong>Node.js</strong>
  &nbsp;&nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg" width="24" height="24" alt="React" align="center" />
  <strong>React</strong>
  &nbsp;&nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg" width="24" height="24" alt="MongoDB" align="center" />
  <strong>MongoDB</strong>
  &nbsp;&nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/redis/redis-original.svg" width="24" height="24" alt="Redis" align="center" />
  <strong>Redis</strong>
  &nbsp;&nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg" width="24" height="24" alt="Tailwind CSS" align="center" />
  <strong>Tailwind CSS</strong>
  &nbsp;&nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg" width="24" height="24" alt="Docker" align="center" />
  <strong>Docker</strong>
</p>

<br/>

[Overview](#platform-overview) •
[Features](#key-features) •
[Architecture](#system-architecture) •
[Pipeline](#generation-pipeline-sequence) •
[Engineering](#core-system-design) •
[Trade-offs](#system-design-trade-offs) •
[Setup](#getting-started)

</div>

---

## Platform Overview

![Aavira Platform Overview](./docs/hero.svg)

Aavira is an end-to-end AI software development environment that turns text prompts or reference URLs into runnable full-stack applications. It pairs a multi-stage agentic backend with an in-browser code editor, live sandbox preview, version history, and one-click export/deployment.

> **Project Background:** Originally built for **Devplex AI** (now sunsetted due to lack of funding). I served as the lead/core developer and authored ~87% of the codebase, including the agentic generation pipeline, streaming backend services, and interactive frontend IDE.

### The Problem

Building an MVP or iterating on full-stack prototypes with standard chat-based AI tools introduces several bottlenecks:

- **Fragmented outputs:** Chat responses produce isolated code blocks that require manual wiring, dependency setup, and file placement.
- **No live execution loop:** Developers must leave the AI interface to install packages, run dev servers, and debug runtime errors.
- **Coarse regeneration:** Small UI or logic changes often overwrite entire files instead of applying targeted patches.
- **Deployment friction:** Moving from generated code to a shareable GitHub repository or live URL requires repetitive manual configuration.

### The Solution

Aavira integrates **agentic planning and code generation**, **in-browser sandbox execution**, and **automated deployment** into a single workflow:

- **Backend Orchestration (Node.js + LangGraph):** Breaks prompts into structured plans, streams file generation, and applies incremental patches.
- **In-Browser IDE (React + Monaco + Sandpack / WebContainer):** Renders a live file tree, code editor, terminal (`xterm.js`), and real-time preview directly in the browser.
- **Persistent State & Metering (MongoDB + Redis):** Stores project versions, chat history, user sessions, and per-model token usage.

---

## Key Features

- **Agentic Full-Stack Generation:** Uses LangGraph state machines and multi-step reasoning (`PlanningService`, `ReasoningEngine`, `ExecutionEngine`, `ReflectionService`) to scaffold multi-file apps.
- **Streaming Code & Patching:** Streams generated files in real time and applies targeted diffs via `streamParser.js` and `patchApplier.js`.
- **Prompt Enhancement:** Expands brief user prompts into detailed technical specifications before generation (`promptEnhancer.js`).
- **Website Cloning & Web Search:** Scrapes reference URLs using Firecrawl and Puppeteer (`WebCloneService.js`, `WebClonerWithStreaming.js`) and enriches context via web search.
- **In-Browser IDE & Terminal:** Combines Monaco Editor, Sandpack, WebContainer API, and Xterm.js for live editing and execution without local setup.
- **Version Control & Collaboration:** Tracks project snapshots (`VersionControlService.js`) and supports project collaborators.
- **Export & Deployment:** Pushes generated projects to GitHub (`GitHubService.js` via Octokit), deploys to Netlify/Vercel/Cloudflare, or exports as a downloadable ZIP.
- **Token & Cost Management:** Tracks LLM token consumption and dynamic OpenRouter model pricing (`TokenManagementService.js`).
- **Authentication & Payments:** Supports Google and GitHub OAuth (Passport.js), JWT sessions, and PayU / PhonePe billing integrations.

---

## System Architecture

Aavira separates the interactive browser IDE, API gateway, agentic LLM orchestration, and persistence layers into modular components.

| Component | Responsibility |
|---|---|
| React + Vite IDE | Provides the chat interface, Monaco code editor, file explorer, terminal, and live preview. |
| Express API Gateway | Handles authentication, rate limiting, project CRUD, streaming responses, and webhooks. |
| Agentic Engine (`agentGraph` / `agent`) | Orchestrates planning, reasoning, code generation, reflection, and patch application. |
| Web Scraper & Search | Extracts structure and styles from target URLs via Firecrawl, Puppeteer, and Perplexity. |
| MongoDB | Stores users, projects, chat history, project versions, sessions, and token usage logs. |
| Redis | Backs distributed rate limiting and caching layers. |
| Integration & Export | Connects to OpenRouter, Gemini, GitHub (Octokit), Cloudinary, and Netlify. |

### Layer Responsibilities

**Presentation Layer (`frontend/`)**

Manages application state with Redux Toolkit, renders the Monaco editor and live Sandpack/WebContainer previews, and streams generation progress from the backend.

**Orchestration & Agent Layer (`backend/services/`)**

Coordinates LLM calls across Gemini and OpenRouter, runs LangGraph workflows, parses streamed file chunks, and applies incremental code patches.

**Storage & Caching Layer (`backend/Database/`, `backend/models/`)**

Persists user accounts, sessions (`connect-mongo`), project snapshots, and token accounting in MongoDB, while Redis supports rate limiting (`rate-limit-redis`).

**Integration & Deployment Layer (`backend/routes/`)**

Exposes endpoints for GitHub repository creation/push, ZIP bundling (`jszip`), media uploads (`cloudinary`), transactional email (`nodemailer` / Brevo), and payments.

---

## Generation Pipeline Sequence

The generation pipeline streams structured outputs from the agentic backend directly into the browser workspace.

### Request Lifecycle

1. **Prompt Submission:** The user enters a prompt (or target URL to clone) in the React IDE.
2. **Prompt Enhancement:** `promptEnhancer.js` optionally refines the prompt with architectural and UI details.
3. **Agent Planning:** `PlanningService.js` and `buildGraph.js` decompose the request into file structures, dependencies, and implementation steps.
4. **Streaming Generation:** `FullStackGeneratorWithStreaming.js` / `UnifiedAgentV2.js` streams code chunks from the selected LLM (Gemini / OpenRouter).
5. **Stream Parsing & Patching:** `streamParser.js` and `patchApplier.js` extract file paths and apply changes cleanly to the project state.
6. **In-Browser Execution:** The frontend updates the Monaco editor and mounts the updated files inside Sandpack / WebContainer for instant live preview.
7. **Versioning & Metering:** `VersionControlService.js` saves project snapshots and `TokenManagementService.js` records token usage in MongoDB.
8. **Export / Deploy:** The user can export a ZIP archive or push directly to GitHub / Netlify.

---

## Core System Design

### 1. Multi-Stage Agentic Graph (LangGraph)

Rather than relying on a single monolithic completion, Aavira structures generation as a stateful graph.

- **State Management:** `agentState.js` tracks messages, file maps, execution errors, and iteration counts.
- **Role Separation:** `PlanningService.js`, `ReasoningEngine.js`, `ExecutionEngine.js`, and `ReflectionService.js` isolate planning from code emission and self-correction.

Implementation: `backend/services/agentGraph/buildGraph.js`, `backend/services/agent/UnifiedAgentV2.js`

### 2. Streaming Output & Incremental Patching

Full-stack projects contain dozens of files. Re-generating entire files on every follow-up prompt is slow and token-expensive.

- `streamParser.js` parses structured file blocks incrementally as tokens arrive.
- `patchApplier.js` applies targeted edits to existing files during iterative enhancement (`CodeEnhancer.js`).

### 3. In-Browser Sandbox Execution

To avoid provisioning expensive server-side containers for every preview session, execution runs client-side:

- **Sandpack (`@codesandbox/sandpack-react`)** and **WebContainer (`@webcontainer/api`)** boot Node/React environments directly in the browser.
- **Xterm.js (`@xterm/xterm`)** provides an interactive terminal bound to the sandbox runtime.

### 4. Dynamic Model Routing & Token Accounting

Aavira supports multiple LLM providers (Google Gemini and OpenRouter models) with per-request metering:

- `config/openrouterPricing.js` initializes model pricing metadata at server startup.
- `TokenManagementService.js` tracks input/output token consumption per user and project.

### 5. Web Cloning & Live Context Retrieval

Users can provide a reference website URL to replicate its layout and styling:

- `WebCloneService.js` and `WebClonerWithStreaming.js` use `@mendable/firecrawl-js` and `puppeteer-core` to extract DOM/layout context before feeding it into the generator.

---

## Security & Reliability

### Authentication & Session Management

- Supports email/password (`bcryptjs` + JWT) alongside **Google OAuth 2.0** and **GitHub OAuth** via Passport.js.
- Server sessions are persisted in MongoDB via `connect-mongo` (`devplex.session`).
- CORS origin validation restricts browser requests to configured frontend and payment domains.

### API Protection & Validation

- Request validation using `express-validator` and `zod`.
- Security headers via `helmet` and Redis-backed rate limiting (`express-rate-limit` + `rate-limit-redis`).
- Service health monitoring via `ServiceHealthService.js` and `adminServiceHealth.js`.

---

## Frontend Workspace

The frontend is built with React and Vite, combining an interactive IDE with real-time visualization.

| Technology | Purpose |
|---|---|
| React 18 + Vite | Core UI framework and build tooling |
| Redux Toolkit | Client state management for projects, files, and UI |
| Monaco Editor | Full-featured code editor with syntax highlighting |
| Sandpack & WebContainer | Client-side sandboxed code execution and live preview |
| Xterm.js | Embedded browser terminal |
| Tailwind CSS + Radix UI | Responsive UI components and styling |

---

## System Design Trade-offs

| Decision | Advantages | Trade-offs |
|---|---|---|
| Client-Side Sandboxes (Sandpack / WebContainer) | Zero server-side container orchestration cost and instant startup. | Bound by browser memory/CPU limits and Cross-Origin Isolation requirements. |
| Multi-Provider LLM Routing (OpenRouter + Gemini) | Flexibility to balance cost, speed, and code quality across models. | Requires normalizing streaming formats and maintaining pricing caches. |
| MongoDB Document Storage | Flexible schema for nested project file trees, versions, and chat histories. | Less suited for complex relational analytics without extra aggregation. |
| Streaming Responses | Immediate visual feedback in the IDE during multi-file generation. | Requires resilient stream parsing (`streamParser.js`) for partial/malformed chunks. |

---

## Getting Started

### Prerequisites

- **Node.js** >= 18.x
- **MongoDB** instance (local or MongoDB Atlas)
- **Redis** instance (optional, for rate limiting)
- API keys for **Gemini** / **OpenRouter** (see `.env.example` files)

### 1. Clone & Configure Environment

```bash
git clone https://github.com/yashtupkar/aavira.git
cd aavira
```

Copy the environment templates and fill in your credentials:

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env
```

### 2. Run the Backend

```bash
cd backend
npm install
npm run dev
```

### 3. Run the Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## Future Roadmap

- [ ] **Automated Test Suite:** Add unit and integration tests for `agentGraph` nodes and `patchApplier.js`.
- [ ] **Containerized Full-Stack Previews:** Optional cloud micro-VM previews for heavy backend workloads.
- [ ] **Architecture Diagrams:** Add SVG system and sequence diagrams to `docs/`.
- [ ] **One-Click Database Provisioning:** Automated MongoDB/Postgres schema seeding for generated apps.

---

## Project Status

Aavira is an archived startup codebase (**Devplex AI**) maintained as an engineering portfolio project showcasing agentic LLM orchestration, streaming code generation, and browser-based IDE architecture.

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**Aavira — Agentic Full-Stack App & Website Generator**

Built with Node.js, React, LangGraph, MongoDB, Redis, and Tailwind CSS.

</div>
