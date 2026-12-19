# Getting Started

<cite>
**Referenced Files in This Document**
- [readme.md](file://readme.md)
- [DEVELOPER_SETUP.md](file://docs/DEVELOPER_SETUP.md)
- [DNS_SETUP.md](file://docs/DNS_SETUP.md)
- [backend/package.json](file://backend/package.json)
- [frontend/package.json](file://frontend/package.json)
- [backend/app.js](file://backend/app.js)
- [backend/Database/DB-connection.js](file://backend/Database/DB-connection.js)
- [backend/config/passport.js](file://backend/config/passport.js)
- [backend/.env](file://backend/.env)
- [frontend/.env](file://frontend/.env)
- [frontend/src/main.jsx](file://frontend/src/main.jsx)
- [frontend/vite.config.js](file://frontend/vite.config.js)
- [backend/Dockerfile](file://backend/Dockerfile)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)
10. [Appendices](#appendices)

## Introduction
This guide helps new developers set up DevplexAi locally and run the full stack quickly. You will install prerequisites, configure environment variables for both backend and frontend, install dependencies, run the app in development mode, and optionally build for production. It also includes troubleshooting tips and references to advanced deployment guides for DNS and subdomain publishing.

## Project Structure
DevplexAi is a monorepo with a backend built on Node.js/Express and a frontend built with React/Vite. The backend connects to MongoDB, integrates with external services (OpenRouter, Cloudinary, Brevo SMTP, PhonePe), and exposes REST endpoints. The frontend uses Redux, Tailwind CSS, and Vite for development and builds.

```mermaid
graph TB
subgraph "Backend (Node.js/Express)"
BE_App["app.js"]
BE_DB["DB-connection.js"]
BE_Passport["config/passport.js"]
BE_Env[".env"]
BE_Pkg["backend/package.json"]
end
subgraph "Frontend (React/Vite)"
FE_Main["src/main.jsx"]
FE_Env[".env"]
FE_Vite["vite.config.js"]
FE_Pkg["frontend/package.json"]
end
BE_App --> BE_DB
BE_App --> BE_Passport
BE_App -.uses.-> BE_Env
FE_Main -.reads.-> FE_Env
FE_Main --> FE_Vite
BE_Pkg --> BE_App
FE_Pkg --> FE_Main
```

**Diagram sources**
- [backend/app.js](file://backend/app.js#L1-L176)
- [backend/Database/DB-connection.js](file://backend/Database/DB-connection.js#L1-L14)
- [backend/config/passport.js](file://backend/config/passport.js#L1-L86)
- [backend/.env](file://backend/.env#L1-L53)
- [frontend/src/main.jsx](file://frontend/src/main.jsx#L1-L31)
- [frontend/.env](file://frontend/.env#L1-L3)
- [frontend/vite.config.js](file://frontend/vite.config.js#L1-L25)
- [backend/package.json](file://backend/package.json#L1-L59)
- [frontend/package.json](file://frontend/package.json#L1-L102)

**Section sources**
- [readme.md](file://readme.md#L181-L218)

## Core Components
- Backend entry point initializes Express, loads environment variables, sets up CORS, sessions, Passport OAuth, and mounts routes.
- Database connection uses Mongoose and reads the MongoDB URI from environment variables.
- Frontend entry point configures Redux, theme provider, Google OAuth provider, and mounts the root component.
- Environment variables drive runtime behavior for database, authentication, AI services, emails, uploads, payments, and OAuth.

**Section sources**
- [backend/app.js](file://backend/app.js#L1-L176)
- [backend/Database/DB-connection.js](file://backend/Database/DB-connection.js#L1-L14)
- [frontend/src/main.jsx](file://frontend/src/main.jsx#L1-L31)

## Architecture Overview
The system consists of:
- Client (browser) running React/Vite
- Express backend serving REST endpoints and SSE
- MongoDB for persistence
- External integrations: OpenRouter, Cloudinary, Brevo SMTP, PhonePe, GitHub OAuth, Google OAuth

```mermaid
graph TB
Client["Browser (React/Vite)"] --> API["Express Backend"]
API --> DB["MongoDB"]
API --> OR["OpenRouter API"]
API --> CL["Cloudinary"]
API --> BR["Brevo SMTP"]
API --> PP["PhonePe"]
API --> GH["GitHub OAuth"]
API --> GG["Google OAuth"]
```

**Diagram sources**
- [backend/app.js](file://backend/app.js#L1-L176)
- [backend/package.json](file://backend/package.json#L1-L59)

## Detailed Component Analysis

### Prerequisites and Installation
- Prerequisites:
  - Node.js v18+ (backend) or Node 20.x (frontend)
  - npm or yarn
  - MongoDB (local or Atlas)
  - Git
- Installation steps:
  - Clone the repository
  - Install backend dependencies
  - Install frontend dependencies

These steps are documented in the project’s Getting Started section and Developer Setup guide.

**Section sources**
- [readme.md](file://readme.md#L221-L254)
- [DEVELOPER_SETUP.md](file://docs/DEVELOPER_SETUP.md#L46-L82)

### Environment Configuration
Configure environment variables for both backend and frontend. The backend expects variables for database, JWT, AI service, OAuth, email, uploads, payments, and optional deployment tokens. The frontend requires base URL and Google OAuth client ID.

- Backend .env variables (selected):
  - Database: MONGO_URI
  - Authentication: JWT_SECRET, FRONTEND_URL, BACKEND_URL
  - AI service: OPENROUTER_API_KEY, PERPLEXITY_API_KEY
  - Email: BREVO_API_KEY, SENDER_EMAIL
  - Cloudinary: CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
  - Payments: PAYU_KEY, PAYU_SALT, PAYU_ENV, PHONEPE_* (merchant, salt, auth token, environment, redirect, callback)
  - OAuth: GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, GITHUB_CALLBACK_URL, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
  - Puppeteer (Windows): PUPPETEER_EXECUTABLE_PATH
  - Other: PORT, NODE_ENV, NETLIFY_TOKEN, PUBLISH_BASE_DOMAIN

- Frontend .env variables (selected):
  - VITE_BASE_URL
  - VITE_GOOGLE_CLIENT_ID
  - VITE_ENABLE_FREE_MODEL

Notes:
- Ensure FRONTEND_URL and BACKEND_URL match the ports used by the frontend and backend.
- For OAuth, configure callback URLs to match the backend URL.
- For PhonePe, ensure redirect and callback URLs are set appropriately for local development.

**Section sources**
- [readme.md](file://readme.md#L255-L313)
- [DEVELOPER_SETUP.md](file://docs/DEVELOPER_SETUP.md#L83-L142)
- [backend/.env](file://backend/.env#L1-L53)
- [frontend/.env](file://frontend/.env#L1-L3)

### Running the Application in Development Mode
- Start the backend:
  - Change to the backend directory and run the development script.
  - The backend listens on the configured port and serves a simple “Hello” response at the root.
- Start the frontend:
  - Change to the frontend directory and run the development script.
  - The frontend starts on the configured port and connects to the backend via the base URL.

Verification:
- Backend health check: visit the backend root URL to confirm it responds.
- Frontend load: open the frontend URL in a browser.

**Section sources**
- [readme.md](file://readme.md#L313-L355)
- [DEVELOPER_SETUP.md](file://docs/DEVELOPER_SETUP.md#L143-L164)
- [backend/app.js](file://backend/app.js#L155-L157)

### Building for Production
- Backend:
  - Use the start script to run the production server.
- Frontend:
  - Build the project and preview the production bundle.

**Section sources**
- [readme.md](file://readme.md#L339-L355)
- [backend/package.json](file://backend/package.json#L1-L20)
- [frontend/package.json](file://frontend/package.json#L1-L20)

### Advanced Deployment Scenarios
- DNS and subdomain publishing:
  - Configure wildcard DNS to point subdomains to Netlify.
  - Set environment variables for Netlify token and base domain.
  - Test subdomain resolution and SSL provisioning.

- Containerized backend:
  - Build a Docker image and run it with environment variables mounted.
  - The container exposes the backend on an internal port mapped to the host.

**Section sources**
- [DNS_SETUP.md](file://docs/DNS_SETUP.md#L1-L175)
- [DNS_SETUP.md](file://docs/DNS_SETUP.md#L137-L151)
- [backend/Dockerfile](file://backend/Dockerfile#L1-L24)

## Dependency Analysis
- Backend dependencies include Express, Mongoose, Passport, JWT, CORS, sessions, Cloudinary, Nodemailer, Puppeteer, PhonePe SDK, and others.
- Frontend dependencies include React, Redux, Tailwind, Vite, Monaco Editor, Chart.js, and various UI libraries.

```mermaid
graph LR
BE["backend/package.json"] --> Express["express"]
BE --> Mongoose["mongoose"]
BE --> Passport["passport"]
BE --> JWT["jsonwebtoken"]
BE --> Cors["cors"]
BE --> Sessions["express-session"]
BE --> Cloudinary["cloudinary"]
BE --> Nodemailer["nodemailer"]
BE --> Puppeteer["puppeteer-core"]
BE --> PhonePe["phonepe-pg-sdk-node"]
FE["frontend/package.json"] --> React["react"]
FE --> Redux["@reduxjs/toolkit"]
FE --> Tailwind["tailwindcss"]
FE --> Vite["vite"]
FE --> Monaco["@monaco-editor/react"]
FE --> Chart["chart.js"]
```

**Diagram sources**
- [backend/package.json](file://backend/package.json#L1-L59)
- [frontend/package.json](file://frontend/package.json#L1-L102)

**Section sources**
- [backend/package.json](file://backend/package.json#L1-L59)
- [frontend/package.json](file://frontend/package.json#L1-L102)

## Performance Considerations
- Use production builds for both backend and frontend to optimize performance.
- Keep environment variables minimal and avoid unnecessary logging in production.
- Monitor external service rate limits (OpenRouter, Cloudinary, Brevo, PhonePe).
- Enable caching for pricing and service health checks where applicable.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Node version mismatch:
  - Ensure Node.js version meets backend and frontend requirements.
- CORS blocked:
  - Verify FRONTEND_URL and BACKEND_URL match the ports used by the frontend and backend.
- MongoDB connection errors:
  - Check MONGO_URI and database availability.
- Email failures:
  - Validate BREVO_API_KEY and SENDER_EMAIL.
- Cloudinary upload errors:
  - Verify Cloudinary credentials and file types.
- OpenRouter errors:
  - Set OPENROUTER_API_KEY and respect rate limits.
- Puppeteer on Windows:
  - Set PUPPETEER_EXECUTABLE_PATH to Chrome.

Quick verification checklist:
- Backend responds at the backend URL.
- Frontend loads at the frontend URL.
- Google/GitHub OAuth sign-in flows redirect correctly.
- Upload endpoint returns a Cloudinary URL.
- PayU test order creates and redirects to success/failure pages.

**Section sources**
- [DEVELOPER_SETUP.md](file://docs/DEVELOPER_SETUP.md#L191-L209)

## Conclusion
By following this guide, you can set up DevplexAi locally, configure environment variables, install dependencies, run the application in development mode, and build for production. For advanced scenarios like DNS-based subdomain publishing, refer to the DNS Setup guide. If you encounter issues, use the troubleshooting checklist and environment variable references to diagnose and resolve problems quickly.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Practical Configuration References
- Backend .env template and notes:
  - See the Getting Started section for a complete template and comments.
  - See the Developer Setup guide for additional notes and environment variable examples.

- Frontend .env template and notes:
  - See the Getting Started section for a minimal template.
  - The frontend reads VITE_* variables at build time; ensure VITE_BASE_URL points to the backend.

- OAuth callback URLs:
  - Backend expects GitHub callback URL to match the configured callback URL.
  - Frontend Google OAuth provider reads the client ID from environment.

- Expected startup output:
  - Backend prints a success message upon connecting to MongoDB and listens on the configured port.
  - Frontend starts the development server and opens the browser at the configured port.

**Section sources**
- [readme.md](file://readme.md#L255-L355)
- [DEVELOPER_SETUP.md](file://docs/DEVELOPER_SETUP.md#L83-L164)
- [backend/app.js](file://backend/app.js#L1-L176)
- [backend/Database/DB-connection.js](file://backend/Database/DB-connection.js#L1-L14)
- [frontend/src/main.jsx](file://frontend/src/main.jsx#L1-L31)