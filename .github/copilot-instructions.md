# Devplex AI - Copilot Instructions for AI Agents

## 🎯 Project Overview

**Devplex AI** is an AI-powered full-stack MVP generator that converts text prompts into production-ready web and mobileapplications. Users can generate React frontends, full-stack apps, enhance code, clone websites, and deploy instantly.

**Key Value Prop:** Generate MVPs in <60 seconds using Claude Sonnet 4.5 or Gemini Pro via OpenRouter API.

---

## 🏗️ Critical Architecture Patterns

### Monorepo Structure

```
backend/          # Express.js + MongoDB (port 5000)
├── routes/       # HTTP endpoints organized by domain
├── services/     # Business logic (AI agents, token mgmt, web scraping)
├── models/       # Mongoose schemas (User, Project, Subscription, Chat, etc.)
├── utils/        # Utilities (promptTemplates.js, activityLogger.js, tokenManager.js)
└── config/       # Passport, email, OpenRouter pricing cache

frontend/         # React 18 + Vite (port 5173)
├── src/
│   ├── components/   # Organized: AdminComponents/, ChatAsistantComponent/, workspace/
│   ├── pages/        # Route-level pages
│   └── redux/        # authSlice.js manages auth state
└── Data/         # Static lookup data & prompts
```

### Core Service Architecture

**UnifiedAgentService.js** is the heart of code generation:

- Detects operation mode: `generation`, `enhancement`, `error_fix`, `web_cloning`
- Streams responses via OpenRouter API (`anthropic/claude-sonnet-4.5` default)
- Manages conversation history from Chat documents
- Returns structured code with markers: `INTRO_START`, `TITLE_START`, `EXPLANATION_START`, `FILE_START`
- **Streaming is critical**: Use `onStream` callback for real-time updates, `onFinal` for complete response

**TokenManagementService.js**:

- Tracks token usage per user from OpenRouter streaming responses
- Enforces subscription limits (free tier: 10k tokens, checked in auth.js line ~35)
- Updates `TokenUsageLog` and `Subscription.tokensUsed` atomically

**ChatAssistant.js**:

- Conversational AI with web search context
- Maintains conversation history for multi-turn chats
- Includes hardcoded Devplex context in system prompt

---

## 🔑 Key Technical Patterns

### 1. **Streaming Response Handling**

All AI responses use Server-Sent Events (SSE) style streaming:

```javascript
// UnifiedAgentService pattern
onStream?.({
  type: "chunk",
  data: "INTRO_START\n...",
});
onStream?.({
  type: "completion",
  status: "success",
  data: parsedResponse,
});
```

**Why**: Provides real-time feedback while generating code (critical UX feature).

### 2. **Prompt Template System** (`utils/promptTemplates.js`)

- `getGenerationPrompt()`: New project creation, expects specific output markers
- `getEnhancementPrompt()`: Modify existing code
- `getIterativeUpdatePrompt()`: Follow-up requests
- `getErrorFixPrompt()`: Fix compilation errors with context
- **All return dedented strings** with strict format expectations (markers like `FILE_START:`)

### 3. **Project File Structure**

Projects stored as MongoDB documents with embedded `files` array:

```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  title: String,
  description: String,
  files: [{ filename, code, language }],
  conversationHistory: [{ role, content, timestamp }],
  templateType: "frontend" | "fullstack",
  deployedUrl: String
}
```

**Pattern**: Always include `project.files` in UnifiedAgent calls for context.

### 4. **Authentication Flow**

- **JWT + Passport sessions**: OAuth (Google/GitHub) + email/password
- `authMiddleware.js`: Validates JWT, attaches user to `req.user`
- **Token refresh logic** (`FRONTEND_AUTH_IMPLEMENTATION.md`):
  - Frontend axios interceptor auto-refreshes on 401
  - Backend: `POST /auth/refresh-token` + `POST /auth/logout`
- **Free tier enforcement**: `auth.js` line 35-45 creates Subscription(tokensAllocated: 10000)

### 5. **Database Models Key Relationships**

- `User` → `Subscription` (1-to-1): Plan + token limits
- `User` → `Project` (1-to-many): Generated code projects
- `User` → `Chat` (1-to-many): Conversation sessions
- `Chat` → `ChatMessage` (1-to-many): Individual messages with streaming metadata
- **Token tracking**: `TokenUsageLog` records per-request usage; `Subscription.tokensUsed` updated atomically

---

## 🚀 Developer Workflow

### Local Development

```bash
# Backend (needs MONGO_URI, OPENROUTER_API_KEY, etc. in .env)
cd backend && npm install
npm run dev                    # runs with nodemon on port 5000

# Frontend (needs VITE_BASE_URL pointing to backend)
cd frontend && npm install
npm run dev                    # Vite dev server on port 5173
```

### Environment Variables (Critical)

**Backend** (`.env`):

- `OPENROUTER_API_KEY`: Required for all AI operations
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: Session signing key
- `CLOUDINARY_*`: Image uploads
- `BREVO_API_KEY`: Email sending
- `PHONEPE_*`, `PAYU_*`: Payment gateways (test keys in DEVELOPER_SETUP.md)

**Frontend** (`.env`):

- `VITE_BASE_URL=http://localhost:5000`: Backend URL
- `VITE_GOOGLE_CLIENT_ID`: OAuth

### Testing/Debugging

- **No test suite configured**: `package.json` has no test command
- **Debugging**: Use browser DevTools (Redux state in redux/store.js) + server logs
- **Common issues**:
  - CORS failures → check `app.js` allowedOrigins (lines 44-55)
  - Token exhaustion → check Subscription.tokensUsed vs tokensAllocated in DB
  - Streaming broken → ensure `onStream` callback is passed through entire call chain

---

## 📋 Project-Specific Conventions

### Code Generation Markers (Non-Negotiable)

Prompt templates expect AI responses to include:

```
INTRO_START / INTRO_END       → User-friendly greeting + project summary
TITLE_START / TITLE_END       → Project title
EXPLANATION_START / EXPLANATION_END  → Markdown overview with design rationale
FILE_START: <filename>        → Code block (consumed by parser)
UPDATE: creating|<filename>   → Progress indicator
```

**Important**: Frontend parser in components/CodeEditor.jsx relies on these markers to split and display code incrementally.

### Naming Conventions

- **Routes**: Kebab-case files in `routes/` (e.g., `promptEnhancerRoute.js`)
- **Models**: PascalCase exports (e.g., `module.exports = User`)
- **Services**: CamelCase, descriptive (e.g., `UnifiedAgentService.js`, `TokenManagementService.js`)
- **Components**: PascalCase directories + .jsx (e.g., `components/ChatAsistantComponent/`)

### Error Handling Pattern

- **Validation**: Use `express-validator` in routes (see auth.js imports)
- **Async errors**: Wrapped in try-catch, logged to activityLogger.js
- **User-facing errors**: Return JSON `{ error: "message", details: "..." }`
- **Token errors**: Trigger 401 → frontend auto-refreshes token

---

## 🔗 Cross-Component Integration Points

### Frontend → Backend Communication

1. **Auth**: Redux `authActions.js` dispatches after OAuth/login → stores JWT in state
2. **Code Generation**: Components send prompt + projectId to `POST /api/projects/generate` (route: routes/projectRoute.js)
3. **Streaming**: SSE event listener attached to response, displays live updates
4. **Token Usage**: Tracked transparently in TokenManagementService (no frontend code needed)

### Backend Service Chain

```
Express Route → Service (UnifiedAgent/ChatAssistant/etc) → OpenRouter API
                ↓
        Stores result in MongoDB (Project/Chat documents)
                ↓
        Logs activity (activityLogger.js) + token usage (TokenManagementService.js)
```

### External Dependencies

- **OpenRouter API**: All AI calls go here (model: `anthropic/claude-sonnet-4.5`)
- **MongoDB**: Persistent state (Atlas URI via MONGO_URI env var)
- **Cloudinary**: Image uploads (via multer integration in multer/upload.js)
- **Email**: Brevo API for transactional emails (config/emailSender.js)
- **Payments**: PhonePe (webhook in routes/phonePeRoute.js)
- **OAuth**: Google + GitHub (passport.js config)

---

## 📚 Essential Files by Task

### Adding a New AI Feature

1. **Prompt template**: Add function to `utils/promptTemplates.js`
2. **Service logic**: Create/update `services/YourFeatureService.js`
3. **Route**: Add endpoint to `routes/yourRoute.js` with streaming support
4. **Frontend component**: Connect in `frontend/src/components/`
5. **Token tracking**: Ensure `logUsageFromStream()` called in service

### Modifying Authentication

- **Backend**: Routes in `routes/auth.js`, User model in `models/User.js`, middleware in `middleWares/authMiddleware.js`
- **Frontend**: Redux auth logic in `redux/authSlice.js` + `redux/authActions.js`, axios interceptors in `App.jsx`
- **Verify**: Test OAuth flow + token refresh endpoint + free tier token limits

### Fixing Compilation Errors in Generated Code

- **Service**: UnifiedAgentService has `getErrorFixPrompt()` to handle error context
- **Flow**: Error message → prompt to AI → streaming fix → update project files in DB
- **Frontend**: CodeEditor component catches errors and surfaces them

### Adding a New Database Model

1. Create file in `backend/models/YourModel.js` (follow Mongoose pattern from User.js)
2. Add relationship in dependent models (e.g., User.projects references Project)
3. Update routes to query with `.populate()` for related docs
4. Add to MongoDB Atlas (auto-created on first insert)

---

## ⚠️ Common Pitfalls

1. **Forgetting streaming callbacks**: Always pass `onStream` + `onFinal` to UnifiedAgent; frontend depends on real-time updates
2. **Token limits not enforced**: Check Subscription before calling OpenRouter API (see auth.js line 35)
3. **Prompt format mismatch**: Ensure AI response includes markers (INTRO_START, FILE_START, etc.); parser is strict
4. **Missing project context**: Always fetch `project.files` before calling enhancement/error-fix endpoints
5. **CORS failures in local dev**: Ensure `http://localhost:5173` in `allowedOrigins` (app.js line 50)
6. **Conversation history corruption**: Chat messages stored as-is; ensure timestamps + role fields consistent across routes

---

## 🎓 Understanding the AI Agent Loop

1. User submits prompt → Frontend sends to backend with project context
2. Backend detects operation mode (generation/enhancement/error-fix/web-clone)
3. UnifiedAgentService constructs prompt + conversation history
4. OpenRouter stream starts → onStream callback fires per chunk
5. Frontend parser extracts markers (INTRO_START, FILE_START, etc.)
6. Files stored in Project.files → conversation logged to Chat document
7. Token usage tracked atomically via logUsageFromStream()
8. Response streamed to user real-time

**Key insight**: The entire system is optimized for streaming + token tracking. Batch responses break UX.

---

## 📖 Quick Reference: Key Files

| File                                         | Purpose                           |
| -------------------------------------------- | --------------------------------- |
| `backend/services/UnifiedAgentService.js`    | Core code generation logic        |
| `backend/utils/promptTemplates.js`           | AI prompt templates (2100+ lines) |
| `backend/services/TokenManagementService.js` | Token tracking from streams       |
| `backend/models/User.js` + `Subscription.js` | Auth + billing                    |
| `backend/routes/auth.js`                     | JWT + OAuth endpoints             |
| `frontend/redux/authSlice.js`                | Auth state management             |
| `frontend/src/App.jsx`                       | Axios interceptors + streaming    |
| `docs/TECHNICAL_DOCUMENTATION.md`            | Full architecture reference       |
| `docs/DEVELOPER_SETUP.md`                    | Local environment setup           |

---

**Last Updated**: January 2026 | Generated for AI coding agents
