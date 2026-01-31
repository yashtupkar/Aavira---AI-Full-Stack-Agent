# 🚀 Devplex AI – AI-Powered Full Stack App & Website Generator

<div align="center">

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![React Version](https://img.shields.io/badge/react-18.3.1-61dafb.svg)](https://reactjs.org/)
[![Status](https://img.shields.io/badge/status-active%20development-orange.svg)]()

**Build your MVP in 1 minute with AI**  
Devplex AI helps startup founders and teams create **fully functional MVPs** using advanced AI models. Generate **production-ready** web applications and deploy them **instantly**.

[Features](#-features) • [Tech Stack](#-technology-stack) • [Getting Started](#-getting-started) • [Documentation](#-documentation) • [Demo](#-demo)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Technology Stack](#-technology-stack)
- [Architecture](#-architecture)
- [Microservices Scaling Approach](#-microservices-scaling-approach)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Configuration](#environment-configuration)
  - [Running the Application](#running-the-application)
- [Project Structure](#-project-structure)
- [Key Features](#-key-features)
- [API Documentation](#-api-documentation)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)
- [Support](#-support)

---

## 🌟 Overview

Devplex AI is a cutting-edge, AI-powered platform that revolutionizes MVP development. By leveraging state-of-the-art language models (Claude Sonnet 4.5, Gemini Pro), it generates complete, production-ready web applications from simple text prompts.

⚠️ **Current Status:** Active Development - New features and improvements are being continuously added!

### Why Devplex AI?

- ⚡ **Speed**: Generate full-stack applications in under 60 seconds
- 🎯 **Quality**: Production-ready code with best practices
- 🔄 **Iterative**: Enhance and modify generated code in real-time
- 🚀 **Deploy**: One-click deployment to Vercel and Netlify
- 💰 **Cost-Effective**: Token-based pricing model with generous free tier

---

## ✨ Features

### 🤖 AI-Powered Code Generation

- **Full-Stack Applications**: Generate React frontends with Supabase backends
- **React Components**: Create standalone React apps with Vite
- **Real-Time Streaming**: Watch your code being generated live
- **Multi-Model Support**: Choose between Claude Sonnet 4.5 and Gemini Pro
- **Code Enhancement**: Iteratively improve generated code
- **Website Cloning**: Convert existing websites to React components

### 💬 Intelligent Chat Assistant

- Conversational AI interface with context awareness
- Web search integration for real-time information
- Source citations and references
- Multi-turn conversations with persistent history

### 🎨 Advanced Code Editor

- **Monaco Editor Integration**: VS Code-like editing experience
- Syntax highlighting for multiple languages
- Auto-completion and IntelliSense
- Real-time file tree navigation
- Live preview of generated applications

### 📦 Project Management

- Session-based project isolation
- Export projects as ZIP files
- One-click deployment to Netlify
- Project versioning and history
- Bulk project management

### 💳 Flexible Subscription Plans

- **Free Tier**: 500,000 tokens to get started
- **Starter Plan**: Perfect for individual developers
- **Business Plan**: Ideal for small teams
- **Enterprise Plan**: Custom solutions for large organizations
- Multiple payment gateways (PhonePe, Razorpay, Stripe)

### 🔐 Robust Authentication

- Email/password authentication with JWT
- OAuth integration (Google, GitHub)
- Email verification with OTP
- Password reset functionality
- Role-based access control (User, Admin)

### 📊 Admin Dashboard

- User management and analytics
- Token usage monitoring
- Payment transaction tracking
- Service health monitoring
- Activity logs and audit trail

---

## 🛠 Technology Stack

### Backend

| Technology     | Version | Purpose             |
| -------------- | ------- | ------------------- |
| Node.js        | Latest  | Runtime environment |
| Express.js     | 4.21.2  | Web framework       |
| MongoDB        | 6.14.2  | Database            |
| Mongoose       | 8.12.1  | ODM for MongoDB     |
| Passport.js    | 0.7.0   | Authentication      |
| JWT            | 9.0.2   | Token management    |
| OpenRouter API | -       | AI model access     |
| Cloudinary     | 1.41.3  | File storage        |
| Puppeteer      | 24.33.0 | Web scraping        |

### Frontend

| Technology    | Version | Purpose            |
| ------------- | ------- | ------------------ |
| React         | 18.3.1  | UI framework       |
| Vite          | 7.3.0   | Build tool         |
| Redux Toolkit | 2.6.1   | State management   |
| React Router  | 7.3.0   | Routing            |
| Tailwind CSS  | 4.1.4   | Styling            |
| Monaco Editor | 4.7.0   | Code editor        |
| Framer Motion | 12.6.3  | Animations         |
| Axios         | 1.9.0   | HTTP client        |
| Chart.js      | 4.5.0   | Data visualization |

### External Services

- **OpenRouter API**: Access to Claude Sonnet, Gemini Pro
- **MongoDB Atlas**: Cloud database hosting
- **Cloudinary**: Image and file storage
- **Vercel**: Frontend deployment
- **Netlify**: Project deployment
- **Brevo SMTP**: Email delivery

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Client (Browser)                          │
│              React + Vite + Redux + Tailwind                 │
└────────────────────┬────────────────────────────────────────┘
                     │ REST API / SSE
                     │
┌────────────────────▼────────────────────────────────────────┐
│                 Express.js Backend                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Routes  │  │ Services │  │Middleware│  │  Utils   │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└────────────────────┬────────────────────────────────────────┘
                     │
    ┌────────────────┼────────────────┬─────────────────┐
    │                │                │                 │
┌───▼───┐    ┌───────▼──────┐   ┌────▼─────┐   ┌──────▼──────┐
│MongoDB│    │  Cloudinary  │   │OpenRouter│   │   Payment   │
│       │    │   (Storage)  │   │   API    │   │  Gateways   │
└───────┘    └──────────────┘   └──────────┘   └─────────────┘
```

### Monorepo Structure

```
DevplexAi/
├── backend/                 # Node.js/Express backend
│   ├── app.js              # Application entry point
│   ├── config/             # Configuration files (email, OAuth)
│   ├── Database/           # Database connection
│   ├── middleWares/        # Auth and validation middleware
│   ├── models/             # Mongoose schemas
│   ├── routes/             # API route handlers
│   ├── services/           # Business logic services
│   │   ├── FullStackService.js
│   │   ├── ClaudeService.js
│   │   ├── ChatAssistant.js
│   │   └── UnifiedAgentService.js
│   ├── utils/              # Utility functions
│   └── .env                # Environment variables
│
├── frontend/               # React/Vite frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── context/        # Context providers
│   │   ├── hooks/          # Custom hooks
│   │   └── layout/         # Layout components
│   ├── redux/              # Redux store and slices
│   └── .env                # Environment variables
│
├── docs/                   # Documentation
│   ├── TECHNICAL_DOCUMENTATION.md
│   ├── BACKEND_PRD.md
│   ├── DEVELOPER_SETUP.md
│   └── DNS_SETUP.md
│
readme.md              # This file
```

## 🧭 Microservices Scaling Approach

### Service Boundaries

- **Auth & Users Service:** Authentication, JWT issuance, user profile, roles, and verification.
- **AI Generation Service:** Prompt handling, model orchestration, streaming responses, and token usage metering.
- **Projects Service:** Project metadata, files, exports, and collaboration.
- **Payments & Subscriptions Service:** Orders, gateways, webhooks, billing cycles, and entitlements.
- **Search & Scraping Service:** Web search, scraping, and external API integrations.
- **Admin & Analytics Service:** Aggregation, reporting, and dashboards.

### Core Platform Components

- **API Gateway:** Central entry point, routing, auth verification, rate limits, and request shaping.
- **Message Queue:** Offload long-running tasks (generation, scraping, exports) to workers.
- **Caching Layer:** Redis for sessions, rate limits, and frequently accessed metadata.
- **Observability:** Centralized logging, metrics, and distributed tracing across services.

### Data Strategy

- **Service-owned databases:** Each service owns its data and exposes it through APIs.
- **Event-driven sync:** Use events for cross-service updates (user created, subscription updated).
- **Read models:** Build aggregated views for admin dashboards without coupling to core data stores.

### Incremental Migration Plan

1. **Strangler approach:** Extract one service at a time behind the API gateway.
2. **Start with Payments:** Isolate webhook handling and subscription updates.
3. **Move AI Generation:** Separate streaming and compute-heavy workloads.
4. **Split Projects:** Decouple file storage and export pipelines.
5. **Harden observability:** Add tracing and service-level dashboards early.

---

## 🚀 Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18.0.0 or higher)
- **npm** or **yarn**
- **MongoDB** (local installation or MongoDB Atlas account)
- **Git**

### Installation

1. **Clone the repository**

```bash
git clone https://github.com/yourusername/devplex-ai.git
cd devplex-ai
```

2. **Install backend dependencies**

```bash
cd backend
npm install
```

3. **Install frontend dependencies**

```bash
cd ../frontend
npm install
```

### Environment Configuration

#### Backend Environment (.env)

Create a `.env` file in the `backend/` directory:

```env
# Database
MONGO_URI=mongodb://localhost:27017/devplex

# Authentication
JWT_SECRET=your_jwt_secret_key_here

# AI Service
OPENROUTER_API_KEY=your_openrouter_api_key

# OAuth (Google)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# OAuth (GitHub)
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret

# Email Service (Brevo/SMTP)
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Payment Gateways (Optional)
PHONEPE_MERCHANT_ID=your_merchant_id
PHONEPE_SALT_KEY=your_salt_key
RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret
STRIPE_SECRET_KEY=your_stripe_secret

# Deployment (Optional)
NETLIFY_TOKEN=your_netlify_token

# Server
PORT=5000
```

#### Frontend Environment (.env)

Create a `.env` file in the `frontend/` directory:

```env
VITE_BASE_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

### Running the Application

#### Development Mode

1. **Start the backend server**

```bash
cd backend
npm run dev
```

The backend will start on `http://localhost:5000`

2. **Start the frontend development server**

```bash
cd frontend
npm run dev
```

The frontend will start on `http://localhost:5173`

3. **Access the application**

Open your browser and navigate to `http://localhost:5173`

#### Production Build

**Backend:**

```bash
cd backend
npm start
```

**Frontend:**

```bash
cd frontend
npm run build
npm run preview
```

---

## 📁 Project Structure

### Backend Key Files

- **`app.js`**: Main application entry point
- **`routes/`**: API endpoint definitions
  - `auth.js`: Authentication endpoints
  - `Chat.js`: Code generation and chat endpoints
  - `paymentRoute.js`: Payment processing
  - `subscriptionRoute.js`: Subscription management
- **`services/`**: Core business logic
  - `FullStackService.js`: Full-stack app generation
  - `ClaudeService.js`: React component generation
  - `ChatAssistant.js`: AI chat interface
  - `UnifiedAgentService.js`: Intelligent routing
- **`models/`**: Database schemas
  - `User.js`: User account schema
  - `ProjectSchema.js`: Project data schema
  - `Subscription.js`: Subscription schema

### Frontend Key Files

- **`src/App.jsx`**: Main application component and routing
- **`src/pages/`**: Page components
  - `WorkspacePage.jsx`: Code editor and project workspace
  - `ChatAssistant.jsx`: AI chat interface
  - `HomePage.jsx`: Landing page
- **`src/components/`**: Reusable components
  - `CodeEditor.jsx`: Monaco editor integration
  - `globalComponents/`: Shared UI components
- **`redux/`**: State management
  - `authSlice.js`: Authentication state
  - `store.js`: Redux store configuration

---

## 🎯 Key Features

### AI Code Generation

**Generate full-stack applications with a single prompt:**

```javascript
// Example: Generate a Todo App
POST /api/generate-code/stream
{
  "prompt": "Create a todo app with categories and priority levels",
  "model": "anthropic/claude-sonnet-4.5"
}
```

**Features:**

- Real-time streaming of generated code
- Automatic project structure creation
- Best practices and optimizations
- Setup instructions included

### Chat Assistant

**Conversational AI with web search integration:**

```javascript
POST /api/chatResponse
{
  "sessionId": "chat-session-id",
  "message": "How do I implement authentication in React?",
  "model": "anthropic/claude-sonnet-4.5"
}
```

### Project Management

**Export and deploy projects:**

```javascript
// Export project as ZIP
POST /api/export/:sessionId

// Deploy to Netlify
POST /api/deploy/:sessionId
```

---

## 📚 API Documentation

### Authentication

| Endpoint               | Method | Description        |
| ---------------------- | ------ | ------------------ |
| `/auth/sign-up`        | POST   | User registration  |
| `/auth/sign-in`        | POST   | User login         |
| `/auth/logout`         | POST   | User logout        |
| `/auth/verify-account` | POST   | Email verification |
| `/auth/reset-password` | POST   | Password reset     |

### Code Generation

| Endpoint                    | Method | Description                   |
| --------------------------- | ------ | ----------------------------- |
| `/api/generate`             | POST   | Generate code (non-streaming) |
| `/api/generate-code/stream` | POST   | Generate code with streaming  |
| `/api/enhance-chat`         | POST   | Enhance existing code         |

### Projects

| Endpoint                   | Method | Description            |
| -------------------------- | ------ | ---------------------- |
| `/api/projects/:sessionId` | GET    | Get project details    |
| `/api/projects/:sessionId` | PUT    | Update project         |
| `/api/fetch-all-projects`  | GET    | List all user projects |
| `/api/delete-project/:id`  | DELETE | Delete project         |
| `/api/export/:sessionId`   | POST   | Export as ZIP          |
| `/api/deploy/:sessionId`   | POST   | Deploy to Netlify      |

### Subscriptions

| Endpoint                            | Method | Description              |
| ----------------------------------- | ------ | ------------------------ |
| `/api/subscription/my-subscription` | POST   | Get user subscription    |
| `/api/subscription/token-usage`     | GET    | Get token usage stats    |
| `/api/subscription/update-plan`     | POST   | Update subscription plan |

For complete API documentation, see [TECHNICAL_DOCUMENTATION.md](docs/TECHNICAL_DOCUMENTATION.md)

Backend security review and roadmap: [BACKEND_REVIEW.md](BACKEND_REVIEW.md)

---

## 🌐 Deployment

### Backend Deployment (Render/Railway)

1. **Connect your repository** to Render or Railway
2. **Set environment variables** in the platform dashboard
3. **Configure build settings:**
   - Build Command: `npm install`
   - Start Command: `npm start`
4. **Deploy** and note the backend URL

### Frontend Deployment (Vercel)

1. **Connect your repository** to Vercel
2. **Configure project settings:**
   - Framework Preset: Vite
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. **Set environment variables:**
   - `VITE_BASE_URL`: Your backend URL
   - `VITE_GOOGLE_CLIENT_ID`: Google OAuth client ID
4. **Deploy**

### Database Setup (MongoDB Atlas)

1. Create a MongoDB Atlas account
2. Create a new cluster
3. Set up database user and password
4. Whitelist your IP addresses
5. Get the connection string and add to backend `.env`

For detailed deployment instructions, see [DEVELOPER_SETUP.md](docs/DEVELOPER_SETUP.md)

---

## 🤝 Contributing

We welcome contributions! Here's how you can help:

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Commit your changes**
   ```bash
   git commit -m 'Add amazing feature'
   ```
4. **Push to the branch**
   ```bash
   git push origin feature/amazing-feature
   ```
5. **Open a Pull Request**

### Development Guidelines

- Follow existing code style and conventions
- Write clear commit messages
- Add tests for new features
- Update documentation as needed
- Ensure all tests pass before submitting PR

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 💬 Support

### Need Help?

- 📧 **Email**: support@devplex.ai
- 💬 **Discord**: [Join our community](https://discord.gg/devplex)
- 🐛 **Issues**: [GitHub Issues](https://github.com/yourusername/devplex-ai/issues)
- 📖 **Documentation**: [Technical Docs](docs/TECHNICAL_DOCUMENTATION.md)

### Useful Links

- [Developer Setup Guide](docs/DEVELOPER_SETUP.md)
- [Backend PRD](docs/BACKEND_PRD.md)
- [Technical Documentation](docs/TECHNICAL_DOCUMENTATION.md)
- [DNS Setup Guide](docs/DNS_SETUP.md)

---

## 🙏 Acknowledgments

- **OpenRouter** for providing access to advanced AI models
- **Anthropic** for Claude Sonnet
- **Google** for Gemini Pro
- **MongoDB** for database solutions
- **Vercel** for hosting infrastructure
- All our contributors and users!

---

<div align="center">

**Built with ❤️ by the Devplex Team**

[Website](https://devplex.ai) • [Twitter](https://twitter.com/devplex) • [LinkedIn](https://linkedin.com/company/devplex)

⭐ **Star us on GitHub if you find this project useful!** ⭐

</div>
