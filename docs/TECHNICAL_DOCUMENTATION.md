# Devplex AI - Technical Documentation

**Version:** 1.0  
**Last Updated:** 2025  
**Author:** Devplex Development Team

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Technology Stack](#2-technology-stack)
3. [System Architecture](#3-system-architecture)
4. [Backend Documentation](#4-backend-documentation)
5. [Frontend Documentation](#5-frontend-documentation)
6. [Database Schema](#6-database-schema)
7. [API Reference](#7-api-reference)
8. [Authentication & Authorization](#8-authentication--authorization)
9. [Key Features](#9-key-features)
10. [Environment Configuration](#10-environment-configuration)
11. [Deployment](#11-deployment)
12. [Security Considerations](#12-security-considerations)

---

## 1. Architecture Overview

Devplex AI is a full-stack web application designed to generate production-ready MVPs using AI. The application follows a monorepo structure with separate backend and frontend codebases.

### 1.1 System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        Client (Browser)                       │
│                  React + Vite Frontend                        │
└────────────────────┬────────────────────────────────────────┘
                      │ HTTPS/REST API
                      │
┌─────────────────────▼────────────────────────────────────────┐
│                   Express.js Backend                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐          │
│  │   Routes    │  │  Services   │  │ Middleware   │          │
│  └─────────────┘  └─────────────┘  └─────────────┘          │
└────────────────────┬────────────────────────────────────────┘
                     │
    ┌────────────────┼────────────────┐
    │                │                │
┌───▼───┐    ┌───────▼──────┐   ┌────▼─────┐
│ MongoDB│    │  Cloudinary  │   │OpenRouter│
│Database│    │   (Images)   │   │   API    │
└────────┘    └─────────────┘   └──────────┘
```

### 1.2 Monorepo Structure

```
DevplexAi/
├── backend/              # Node.js/Express backend
│   ├── app.js           # Application entry point
│   ├── config/          # Configuration files
│   ├── Database/        # Database connection
│   ├── middleWares/     # Express middleware
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API route handlers
│   ├── services/        # Business logic services
│   ├── utils/           # Utility functions
│   ├── multer/          # File upload configuration
│   └── webScrapper/     # Web scraping utilities
│
└── frontend/            # React/Vite frontend
    ├── src/
    │   ├── components/  # React components
    │   ├── pages/       # Page components
    │   ├── context/     # React Context providers
    │   ├── layout/       # Layout components
    │   └── ReactBits/   # Reusable UI components
    ├── redux/           # Redux store and slices
    ├── Data/            # Static data and configs
    └── public/          # Static assets
```

---

## 2. Technology Stack

### 2.1 Backend Technologies

- **Runtime:** Node.js
- **Framework:** Express.js 4.21.2
- **Database:** MongoDB with Mongoose ODM 8.12.1
- **Authentication:** JWT, Passport.js (Google OAuth, GitHub OAuth)
- **Session Management:** express-session with MongoDB store
- **File Upload:** Multer with Cloudinary integration
- **HTTP Client:** Axios 1.11.0
- **AI Integration:** OpenRouter API (accessing Claude, Gemini models)
- **Payment Gateways:** PhonePe, Razorpay, Stripe
- **Email:** Nodemailer 7.0.3
- **Web Scraping:** Puppeteer 24.20.0, Firecrawl (@mendable/firecrawl-js)
- **Utilities:** bcryptjs, jsonwebtoken, uuid, jszip

### 2.2 Frontend Technologies

- **Framework:** React 18.3.1
- **Build Tool:** Vite 6.2.0
- **Routing:** React Router DOM 7.3.0
- **State Management:** Redux Toolkit 2.6.1, React Context API
- **UI Components:** 
  - Radix UI components
  - Lucide React icons
  - React Icons
- **Code Editor:** Monaco Editor (@monaco-editor/react 4.7.0)
- **Styling:** Tailwind CSS 4.1.4
- **Animations:** Framer Motion 12.6.3, GSAP 3.13.0
- **HTTP Client:** Axios 1.9.0
- **Notifications:** react-hot-toast 2.5.2
- **Other Libraries:**
  - @codesandbox/sandpack-react (code playground)
  - react-markdown (markdown rendering)
  - react-syntax-highlighter (code syntax highlighting)
  - chart.js & recharts (data visualization)

### 2.3 External Services

- **AI Models:** OpenRouter API (Claude Sonnet, Gemini Pro)
- **File Storage:** Cloudinary
- **Deployment:** Vercel (frontend), Render (backend)
- **Database:** MongoDB Atlas (or self-hosted)
- **Email Service:**  Brevo SMTP API configuration

---

## 3. System Architecture

### 3.1 Communication Flow

```
User Request
    │
    ├─► Frontend (React)
    │   ├─► Redux Store (Global State)
    │   ├─► Context API (User, Theme)
    │   └─► API Call (Axios)
    │
    └─► Backend (Express)
        ├─► Middleware (Auth, CORS, Body Parser)
        ├─► Route Handler
        ├─► Service Layer (Business Logic)
        │   ├─► AI Service (OpenRouter)
        │   ├─► Database Operations (Mongoose)
        │   └─► External APIs
        └─► Response (JSON)
```

### 3.2 Data Flow

1. **User Authentication Flow:**
   - User submits credentials → Backend validates → JWT token generated → Stored in localStorage + Redux

2. **Code Generation Flow:**
   - User prompt → Backend validates → Token check → AI API call → Response parsed → Files created → Project saved → Response streamed to frontend

3. **Payment Flow:**
   - User selects plan → Order created → Payment gateway redirect → Webhook callback → Subscription updated → User tokens allocated

---

## 4. Backend Documentation

### 4.1 Application Entry Point

**File:** `backend/app.js`

The main Express application configuration:

```javascript
const express = require("express");
const connectDB = require("./Database/DB-connection");
const app = express();

// Database connection
connectDB();

// Middleware
app.use(express.json());
app.use(cors({ /* CORS configuration */ }));
app.use(session({ /* Session configuration */ }));
app.use(passport.initialize());
app.use(passport.session());

// Routes
app.use("/auth", authRoute);
app.use("/api", chatRoute);
// ... other routes

// File upload endpoint
app.post("/upload", upload.single("file"), (req, res) => { /* ... */ });
```

**Key Features:**
- MongoDB connection on startup
- CORS configured for specific origins
- Session store using MongoDB (connect-mongo)
- Passport.js initialization for OAuth
- File upload endpoint using Multer + Cloudinary

### 4.2 Database Connection

**File:** `backend/Database/DB-connection.js`

```javascript
const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected Successfully");
  } catch (err) {
    console.error(`MongoDB Connection Error: ${err.message}`);
  }
};
```

**Configuration:**
- Connection string from `MONGO_URI` environment variable
- Automatic connection retry on application start

### 4.3 Authentication System

**Middleware:** `backend/middleWares/authMiddleware.js`

JWT-based authentication middleware:

```javascript
const authMiddleware = (req, res, next) => {
  const token = req.header("Authorization")?.split(" ")[1];
  
  if (!token) {
    return res.status(401).json({ message: "Access Denied: No Token Provided" });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid Token" });
  }
};
```

**Authentication Methods:**
1. **Local Authentication:**
   - Email/password with bcrypt hashing
   - JWT token generation (1-hour expiration)
   - Email verification with OTP

2. **OAuth Providers:**
   - Google OAuth 2.0 (via Passport)
   - GitHub OAuth (via Passport)

3. **Session Management:**
   - Express-session with MongoDB store
   - Cookie-based sessions (secure, httpOnly, sameSite: none)

### 4.4 API Routes

#### 4.4.1 Authentication Routes (`/auth`)

**File:** `backend/routes/auth.js`

| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/auth/google-login` | POST | Google OAuth login | No |
| `/auth/sign-up` | POST | User registration | No |
| `/auth/sign-in` | POST | User login | No |
| `/auth/logout` | POST | User logout | Yes |
| `/auth/send-verification-otp` | POST | Send email verification OTP | No |
| `/auth/verify-account` | POST | Verify email with OTP | No |
| `/auth/send-reset-pass-otp` | POST | Send password reset OTP | No |
| `/auth/reset-password` | POST | Reset password with OTP | No |
| `/auth/admin-signin` | POST | Admin login | No |
| `/auth/admin-verification` | POST | Admin 2FA verification | Yes |
| `/auth/user` | GET | Get current user | No (header-based) |
| `/auth/user/:id` | GET | Get user by ID | No (header-based) |

#### 4.4.2 Chat & Code Generation Routes (`/api`)

**File:** `backend/routes/Chat.js`

| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/api/start-chat` | POST | Start new chat session | No |
| `/api/generate` | POST | Generate code (non-streaming) | No |
| `/api/create-fullstack-session` | POST | Create full-stack project session | No |
| `/api/generate-code/stream` | POST | Generate code with streaming | No |
| `/api/enhance-chat` | POST | Enhance existing chat | No |
| `/api/chats/:sessionId` | GET | Get chat by session ID | No |
| `/api/chatHistory/:id` | GET | Get chat history | No |
| `/api/projects/:sessionId` | GET | Get project by session ID | No |
| `/api/projects/:sessionId` | PUT | Update project | No |
| `/api/project/:id` | GET | Get project by ID | No |
| `/api/delete-project/:id` | DELETE | Delete project | No |
| `/api/projectDetails/:sessionId` | GET | Get project details | No |
| `/api/chatResponse` | POST | Get AI chat response | No |
| `/api/chat-sessions/:sessionId` | GET | Get chat session | No |
| `/api/chat-sessions/user/:userId` | GET | Get user's chat sessions | No |
| `/api/fetch-all-projects` | GET | Get all user projects | No |
| `/api/delete-project-by-session/:sessionId` | DELETE | Delete project by session | No |
| `/api/bulk-delete-projects` | DELETE | Bulk delete projects | No |

#### 4.4.3 Deployment Routes (`/api/deploy`)

**File:** `backend/routes/deploy.js`

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/deploy/:sessionId` | POST | Deploy project to Netlify |

**Process:**
1. Fetch project from database
2. Create ZIP file from project files
3. Upload to Netlify via API
4. Return deployment URL

#### 4.4.4 Export Routes (`/api/export`)

**File:** `backend/routes/exportRoute.js`

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/export/:sessionId` | POST | Export project as ZIP file |

#### 4.4.5 Subscription Routes (`/api/subscription`)

**File:** `backend/routes/subscriptionRoute.js`

| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/api/subscription/all` | GET | Get all subscriptions | No |
| `/api/subscription/update/:subscriptionId` | PUT | Update subscription | Yes |
| `/api/subscription/delete/:subscriptionId` | DELETE | Delete subscription | Yes |
| `/api/subscription/my-subscription` | POST | Get user's subscription | No |
| `/api/subscription/update-plan` | POST | Update subscription plan | Yes |
| `/api/subscription/cancel` | POST | Cancel subscription | Yes |
| `/api/subscription/token-usage` | GET | Get token usage | Yes |

**Subscription Plans:**
- `free`: 500,000 tokens allocated
- `starter`: Custom token allocation
- `business`: Custom token allocation
- `enterprise`: Custom token allocation

#### 4.4.6 Payment Routes (`/api/payments`)

**File:** `backend/routes/paymentRoute.js`

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/payments/create-order` | POST | Create payment order |
| `/api/payments/status/:merchantOrderId` | GET | Get payment status |
| `/api/payments/order/:merchantOrderId` | GET | Get order details |
| `/api/payments/health` | GET | Health check |

**Supported Payment Gateways:**
- PhonePe
- Razorpay
- Stripe
- PayPal (planned)

**Features:**
- Order creation with metadata
- GST calculation (India)
- Coupon/discount support
- Webhook handling for payment callbacks

#### 4.4.7 Other Routes

- **Web Scraper** (`/api/web`): Website scraping and cloning
- **Web Search** (`/api/web-search`): Web search integration for AI
- **Prompt Enhancer** (`/api/prompt`): Enhance user prompts
- **OpenRouter** (`/api/openrouter`): OpenRouter API management
- **Contact** (`/api`): Contact form and enterprise contact
- **Waiting List** (`/api/join-waiting-list`): Join waiting list
- **Activity Logs** (`/api/activities`): Activity logging
- **API Management** (`/api`): API key management
- **User Management** (`/api`): User CRUD operations

### 4.5 Services Layer

#### 4.5.1 AI Code Generation Services

**FullStackService.js** - Full-stack app generation with Supabase backend:
- Generates React frontend with Supabase integration
- Includes authentication, database, and API services
- Returns structured JSON with files, project title, and setup instructions

**ClaudeService.js** - React app generation:
- Generates React components using Vite
- Root-level file structure (no src folder)
- Returns components, App.js, index.js, and CSS files

**FullStackGeneratorWithStreaming.js** - Streaming code generation:
- Real-time streaming of code generation
- Progressive file creation updates
- Supports large project generation

**WebCloneService.js** - Website cloning:
- Converts HTML/CSS to React components
- Preserves styling and structure
- Handles assets and images

**CodeEnhancer.js** - Code enhancement:
- Improves generated code quality
- Adds best practices and optimizations

**promptEnhancer.js** - Prompt improvement:
- Enhances user prompts for better AI responses

#### 4.5.2 Chat Assistant Service

**ChatAssistant.js** - AI chat interface:
- Conversational AI responses
- Source citations and references
- Integration with web search
- Multi-turn conversations

#### 4.5.3 Web Services

**WebSearchService.js** - Web search integration:
- Perplexity API integration
- Search result aggregation
- Content extraction

**Web Scraper** (`webScrapper/scraper.js`):
- Puppeteer-based web scraping
- HTML/CSS extraction
- Screenshot generation

### 4.6 Utilities & Configuration

#### 4.6.1 Token Management

**File:** `backend/utils/userTokenManager.js`

Functions:
- `checkUserTokens(userId, requiredTokens)`: Check if user has sufficient tokens
- `deductUserTokens(userId, tokens)`: Deduct tokens from user's subscription
- Returns subscription details and token status

#### 4.6.2 Activity Logging

**File:** `backend/utils/activityLogger.js`

Function:
- `createLog({ userId, username, activity, description, status })`: Create activity log entry

**Activity Types:**
- LOGIN, LOGOUT
- GENERATION
- PAYMENT
- SUBSCRIPTION
- ADMIN_ACTION

**Status Types:**
- success
- failed
- error
- info

#### 4.6.3 Email Configuration

**Files:** 
- `backend/config/emailSender.js`: Nodemailer transporter configuration
- `backend/config/emailTampletes.js`: Email templates

**Templates:**
- Email verification OTP
- Password reset OTP
- Admin verification OTP

#### 4.6.4 File Upload

**File:** `backend/multer/upload.js`

Cloudinary integration:
- Image upload configuration
- Automatic URL generation
- Public ID management

---

## 5. Frontend Documentation

### 5.1 Application Structure

#### 5.1.1 Entry Point

**File:** `frontend/src/main.jsx`

```javascript
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { Provider } from "react-redux";
import { store } from "../redux/store.js";
import { UserProvider } from "./context/UserDetailContext.jsx";
import { AppThemeProvider } from "./context/AppThemeContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AppThemeProvider>
      <Provider store={store}>
        <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
          <UserProvider>
            <App />
          </UserProvider>
        </GoogleOAuthProvider>
      </Provider>
    </AppThemeProvider>
  </StrictMode>
);
```

**Provider Hierarchy:**
1. AppThemeProvider - Theme management
2. Redux Provider - Global state
3. GoogleOAuthProvider - Google OAuth
4. UserProvider - User context

#### 5.1.2 Routing

**File:** `frontend/src/App.jsx`

**Routes:**
- `/` - HomePage
- `/login` - LoginPage
- `/signup` - SignupPage
- `/workspace/:sessionId` - WorkspacePage (main code editor)
- `/chatbot` - ChatAssistant
- `/chatbot/:sessionId` - ChatAssistant with session
- `/pricing` - PricingPage
- `/payment` - PaymentPage
- `/checkout` - PaymentCheckoutPage
- `/profile` - ProfileSettings
- `/admin/*` - Admin dashboard routes
- `/faq` - FAQ page
- `/contact` - ContactForm
- `/projects` - MyProjects
- `/enterprise` - EnterpriseContact
- `/join-waitlist` - JoinWaitListPage

### 5.2 State Management

#### 5.2.1 Redux Store

**File:** `frontend/redux/store.js`

```javascript
import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
});
```

**Auth Slice** (`frontend/redux/authSlice.js`):
- `user`: User object
- `token`: JWT token
- `userId`: User ID
- Actions: `setUser`, `logout`
- Persists to localStorage

#### 5.2.2 Context API

**UserDetailContext** (`frontend/src/context/UserDetailContext.jsx`):
- Fetches user data from API
- Polls every 2 seconds for updates
- Provides user details to components

**AppThemeContext** (`frontend/src/context/AppThemeContext.jsx`):
- Dark mode management (currently forced to dark)
- Theme persistence in localStorage
- Toggle functionality (currently disabled)

### 5.3 Pages Documentation

#### 5.3.1 WorkspacePage

**File:** `frontend/src/pages/WorkspacePage.jsx`

**Features:**
- Monaco code editor integration
- Real-time code editing
- Streaming code generation viewer
- File tree navigation
- Live website preview
- Project export and deployment
- Chat assistant integration
- Model selector for AI

**Key Components:**
- `CodeEditor` - Monaco editor wrapper
- `StreamingCodeViewer` - Real-time code streaming display
- `WebsitePreview` - Live preview of generated project

#### 5.3.2 ChatAssistant

**File:** `frontend/src/pages/ChatAssistant.jsx`

**Features:**
- Conversational AI interface
- Message history
- Source citations
- Search integration
- Session management

#### 5.3.3 Other Pages

- **HomePage** - Landing page with features, testimonials, hero section
- **LoginPage/SignupPage** - Authentication forms
- **PricingPage** - Subscription plans and pricing
- **PaymentPage** - Payment selection
- **PaymentCheckoutPage** - Checkout flow
- **Profile** - User profile settings
- **AdminPages** - Admin dashboard, user management, analytics

### 5.4 Components

#### 5.4.1 Code Editor

**File:** `frontend/src/components/CodeEditor.jsx`

Monaco Editor integration:
- Syntax highlighting
- Auto-completion
- Multi-file editing
- File switching
- Code formatting

#### 5.4.2 Global Components

**Location:** `frontend/src/components/globalComponents/`

- **Navbar** - Main navigation
- **Footer** - Site footer
- **AppSideBar** - Workspace sidebar
- **MyProjects** - Project listing
- **MySubscription** - Subscription management
- **LiveWebsitePreview** - Project preview
- **ThemeTogler** - Theme switcher
- **TokenCounter** - Token usage display
- **ModelSelectorDropdown** - AI model selection

#### 5.4.3 Modals

**Location:** `frontend/src/components/modals/`

- **UpgradePopup** - Subscription upgrade prompt
- **ExportProjectModal** - Project export dialog
- **DeployProjectModal** - Deployment dialog
- **DeleteModal** - Confirmation dialogs
- **UsageLimitAlert** - Token limit warning

#### 5.4.4 HomePage Components

**Location:** `frontend/src/components/HomePageComponents/`

- **Hero** - Landing hero section
- **Features** - Feature showcase
- **Testimonials** - User testimonials
- **Process** - How it works section
- **CTAButton** - Call-to-action buttons

---

## 6. Database Schema

### 6.1 User Schema

**File:** `backend/models/User.js`

```javascript
{
  googleId: String (unique, sparse),
  name: String,
  username: String,
  email: String (required, unique),
  password: String (hashed),
  avatar: String,
  createdAt: Date,
  projects: [ObjectId] (ref: "Project"),
  chats: [ObjectId] (ref: "Chat"),
  subscription: ObjectId (ref: "Subscription"),
  firstLogin: Boolean (default: true),
  role: String (enum: ["user", "admin"], default: "user"),
  verifyOtp: String,
  verifyOtpExpireAt: Number,
  isAccountVerified: Boolean (default: false),
  resetPassOtp: String,
  resetPassOtpExpireAt: Number
}
```

### 6.2 Project Schema

**File:** `backend/models/ProjectSchema.js`

```javascript
{
  sessionId: String (required, unique),
  userId: ObjectId (ref: "User", required),
  response: String,
  updates: [{
    operation: String (required),
    file: String (required)
  }],
  projectTitle: String,
  explanation: String,
  setupInstructions: String,
  files: [{
    filename: String (required),
    code: String (required)
  }],
  createdAt: Date (default: Date.now)
}
```

### 6.3 Chat Schema

**File:** `backend/models/ChatSchema.js`

```javascript
{
  userId: ObjectId (ref: "User", required),
  sessionId: String (required, indexed),
  messages: [{
    role: String (enum: ["user", "assistant"], required),
    content: String (required),
    updates: [{
      operation: String,
      file: String,
      status: String
    }],
    title: String,
    explanation: String,
    model: String,
    usage: {
      prompt_tokens: Number,
      completion_tokens: Number,
      total_tokens: Number
    },
    timestamp: Date (default: Date.now)
  }],
  createdAt: Date (default: Date.now),
  metadata: {
    model: String,
    streaming: Boolean (default: false),
    aiSuccess: Boolean (default: false),
    error: String,
    tokensUsed: Number,
    promptTokens: Number,
    completionTokens: Number
  }
}
```

### 6.4 ChatSession Schema

**File:** `backend/models/ChatSessionSchema.js`

```javascript
{
  userId: ObjectId (ref: "User", required),
  title: String (default: "New Chat"),
  createdAt: Date (default: Date.now),
  updatedAt: Date (default: Date.now)
}
```

### 6.5 ChatMessage Schema

**File:** `backend/models/ChatMessageSchema.js`

```javascript
{
  sessionId: ObjectId (ref: "ChatSession", required),
  userId: ObjectId (ref: "User", required),
  model: String (required),
  role: String (enum: ["user", "assistant", "system", "search"], required),
  content: String (required),
  usage: {
    prompt_tokens: Number,
    completion_tokens: Number,
    total_tokens: Number
  },
  searchData: {
    sources: [Mixed],
    images: [Mixed],
    videos: [Mixed],
    searchDomainFilter: String
  },
  createdAt: Date (default: Date.now)
}
```

### 6.6 Subscription Schema

**File:** `backend/models/Subscription.js`

```javascript
{
  userId: ObjectId (ref: "User"),
  plan: String (enum: ["free", "starter", "business", "enterprise"], default: "free"),
  tokensAllocated: Number (default: 500000),
  tokensUsed: Number (default: 0),
  remainingTokens: Number (default: 500000),
  billingCycle: String (enum: ["monthly", "yearly"], default: "monthly"),
  subscribedAt: Date,
  expiresAt: Date,
  amount: Number (default: 0),
  status: String (enum: ["active", "cancelled"], default: "active"),
  paymentId: ObjectId (ref: "Payment")
}
```

### 6.7 Order Schema

**File:** `backend/models/Order.js`

```javascript
{
  merchantOrderId: String (required, unique),
  transactionId: String,
  amount: Number (required, min: 100, max: 10000000), // in paise
  currency: String (default: "INR", enum: ["INR"]),
  status: String (required, enum: ["CREATED", "PENDING", "COMPLETED", "FAILED", "CANCELLED", "REFUNDED", "PARTIALLY_REFUNDED"], default: "CREATED"),
  userId: ObjectId (ref: "User", required),
  userEmail: String (required),
  planName: String (required),
  planDuration: {
    months: Number (required, min: 1, max: 24),
    label: String (required)
  },
  couponCode: String,
  discountAmount: Number (default: 0, min: 0),
  paymentGateway: String (required, enum: ["PHONEPE", "RAZORPAY", "STRIPE", "PAYPAL"], default: "PHONEPE"),
  checkoutPageUrl: String,
  gstAmount: Number,
  totalAmount: Number,
  createdAt: Date (default: Date.now),
  updatedAt: Date (default: Date.now)
}
```

### 6.8 Payment Schema

**File:** `backend/models/PaymentSchema.js`

```javascript
{
  orderId: String (required, unique),
  userId: String (required),
  amount: Number (required),
  status: String (enum: ["PENDING", "COMPLETED", "FAILED"], default: "PENDING"),
  phonepeTransactionId: String,
  merchantTransactionId: String,
  paymentMethod: String,
  createdAt: Date (default: Date.now),
  updatedAt: Date (default: Date.now)
}
```

### 6.9 Other Schemas

- **ApiSchema** - API key management
- **LogSchema** - Activity logging
- **EnterpriseSchema** - Enterprise contact form
- **WaitingList** - Waiting list emails

---

## 7. API Reference

### 7.1 Authentication Endpoints

#### POST `/auth/sign-up`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user": { /* user object */ },
  "token": "jwt_token_here"
}
```

#### POST `/auth/sign-in`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "jwt_token_here",
  "userId": "user_id",
  "firstLogin": true,
  "user": { /* user object */ }
}
```

### 7.2 Code Generation Endpoints

#### POST `/api/generate`

**Request Headers:**
```
Authorization: Bearer <token>
userid: <user_id>
```

**Request Body:**
```json
{
  "prompt": "Create a todo app",
  "sessionId": "optional_session_id"
}
```

**Response:**
```json
{
  "sessionId": "generated_session_id",
  "project": { /* project object */ },
  "chat": { /* chat object */ }
}
```

#### POST `/api/generate-code/stream`

**Request:** Same as `/api/generate`

**Response:** Server-Sent Events (SSE) stream:
```
data: {"type": "intro", "content": "..."}
data: {"type": "update", "operation": "creating", "file": "App.js"}
data: {"type": "file_start", "filename": "App.js"}
data: {"type": "file_content", "content": "..."}
data: {"type": "file_end", "filename": "App.js"}
data: {"type": "complete"}
```

### 7.3 Project Endpoints

#### GET `/api/projects/:sessionId`

**Response:**
```json
{
  "sessionId": "session_id",
  "files": [
    {
      "filename": "App.js",
      "code": "// code content"
    }
  ],
  "projectTitle": "Project Title",
  "explanation": "Project description"
}
```

#### PUT `/api/projects/:sessionId`

**Request Body:**
```json
{
  "files": [
    {
      "filename": "App.js",
      "code": "updated code"
    }
  ]
}
```

### 7.4 Subscription Endpoints

#### GET `/api/subscription/token-usage`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "subscription": {
    "tokensAllocated": 500000,
    "tokensUsed": 12345,
    "remainingTokens": 487655,
    "plan": "free"
  }
}
```

### 7.5 Payment Endpoints

#### POST `/api/payments/create-order`

**Request Body:**
```json
{
  "amount": 10000, // in paise (₹100)
  "userId": "user_id",
  "metadata": {
    "plan": "starter",
    "duration": "1 Month",
    "customerEmail": "user@example.com"
  }
}
```

**Response:**
```json
{
  "success": true,
  "order": { /* order object */ },
  "checkoutUrl": "https://payment-gateway.com/checkout/..."
}
```

---

## 8. Authentication & Authorization

### 8.1 Authentication Methods

1. **JWT Tokens:**
   - Issued on login/signup
   - Stored in localStorage
   - Sent in Authorization header: `Bearer <token>`
   - 1-hour expiration

2. **OAuth:**
   - Google OAuth 2.0
   - GitHub OAuth
   - Session-based after OAuth callback

3. **Email Verification:**
   - OTP sent via email
   - 24-hour expiration
   - Required for account activation

### 8.2 Authorization Levels

- **User:** Default role, can create projects, manage own data
- **Admin:** Can access admin dashboard, manage users, view analytics

### 8.3 Token Validation

Middleware checks:
- Token presence
- Token validity
- User existence
- Subscription status (for protected operations)

---

## 9. Key Features

### 9.1 AI Code Generation

**Flow:**
1. User submits prompt
2. Backend validates and checks tokens
3. AI service called (OpenRouter → Claude/Gemini)
4. Response parsed into file structure
5. Files stored in MongoDB
6. Real-time updates streamed to frontend

**Supported Outputs:**
- React applications (Vite)
- Full-stack apps (React + Supabase)
- Component-based structures
- Tailwind CSS styling

### 9.2 Streaming Generation

- Real-time code updates
- Progressive file creation
- Status updates (creating, updating, deleting)
- Better UX for long generations

### 9.3 Payment & Subscription

**Features:**
- Multiple payment gateways
- Subscription tiers
- Token-based usage
- GST calculation (India)
- Coupon/discount support
- Automatic subscription renewal

### 9.4 Project Management

- Session-based isolation
- File versioning
- Real-time editing
- Export to ZIP
- One-click deployment (Netlify)

### 9.5 Chat Assistant

- Conversational AI
- Multi-turn conversations
- Web search integration
- Source citations
- Session persistence

---

## 10. Environment Configuration

### 10.1 Backend Environment Variables

**Required:**
```env
MONGO_URI=mongodb://localhost:27017/devplex
JWT_SECRET=your_jwt_secret_key
OPENROUTER_API_KEY=your_openrouter_api_key
PORT=5000

# OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Payment Gateways
PHONEPE_MERCHANT_ID=your_merchant_id
PHONEPE_SALT_KEY=your_salt_key
RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret
STRIPE_SECRET_KEY=your_stripe_secret

# Deployment
NETLIFY_TOKEN=your_netlify_token
```

### 10.2 Frontend Environment Variables

**Required:**
```env
VITE_BASE_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

---

## 11. Deployment

### 11.1 Backend Deployment

1. **Set environment variables** in hosting platform
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Start server:**
   ```bash
   npm start
   ```
4. **Recommended platforms:**
   - Railway
   - Heroku
   - AWS EC2
   - DigitalOcean

### 11.2 Frontend Deployment

1. **Build for production:**
   ```bash
   npm run build
   ```
2. **Deploy to Vercel:**
   - Connect GitHub repository
   - Configure build settings
   - Set environment variables
3. **Or deploy to:**
   - Netlify
   - AWS S3 + CloudFront
   - GitHub Pages

### 11.3 Database Setup

- Use MongoDB Atlas (cloud) or self-hosted MongoDB
- Configure connection string in `MONGO_URI`
- Ensure network access from backend server

---

## 12. Security Considerations

### 12.1 Authentication Security

- Passwords hashed with bcrypt (10 rounds)
- JWT tokens with expiration
- Secure cookies (httpOnly, secure, sameSite)
- OTP expiration (24 hours)

### 12.2 API Security

- CORS configured for specific origins
- Rate limiting on payment endpoints
- Input validation and sanitization
- SQL injection prevention (NoSQL, but still validated)

### 12.3 Data Security

- User tokens validated before operations
- Subscription checks before resource-intensive operations
- Activity logging for audit trail
- Sensitive data not logged

### 12.4 Payment Security

- Payment gateway webhooks verified
- Order IDs validated
- Amount validation (min/max)
- GST calculation server-side

---

## Appendix

### A. File Structure Reference

See [Monorepo Structure](#12-monorepo-structure) section for complete file tree.

### B. API Error Codes

- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (insufficient tokens, subscription expired)
- `404` - Not Found (resource doesn't exist)
- `400` - Bad Request (validation error)
- `500` - Internal Server Error

### C. Token Allocation by Plan

- **Free:** 500,000 tokens
- **Starter:** Custom (typically 2,000,000)
- **Business:** Custom (typically 10,000,000)
- **Enterprise:** Custom (unlimited)

### D. Supported AI Models

- Claude Sonnet 4.5 (via OpenRouter)
- Gemini Pro (via OpenRouter)
- Other models via OpenRouter API

---

**End of Documentation**

