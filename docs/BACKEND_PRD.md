# Devplex AI - Backend Project Requirements Document

**Version:** 1.0  
**Date:** 2025  
**Status:** Active Development

---

## Executive Summary

Devplex AI is an AI-powered platform that generates production-ready MVPs (Minimum Viable Products) in minutes. The backend serves as the core API layer that handles AI code generation, user management, payment processing, and project management.

**Key Objectives:**
- Provide RESTful API for frontend React application
- Integrate with AI models (Claude, Gemini) via OpenRouter
- Manage user authentication and authorization
- Process payments and manage subscriptions
- Handle code generation and project management
- Support streaming responses for real-time user experience

---

## 1. System Architecture Requirements

### 1.1 Technology Stack
- **Runtime:** Node.js
- **Framework:** Express.js 4.21.2
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT, Passport.js (OAuth)
- **File Storage:** Cloudinary
- **Payment Gateways:** PhonePe, Razorpay, Stripe
- **AI Integration:** OpenRouter API

### 1.2 Architecture Pattern
- **Layered Architecture:**
  - Routes Layer (API endpoints)
  - Services Layer (Business logic)
  - Models Layer (Data schemas)
  - Middleware Layer (Auth, validation, logging)

### 1.3 Deployment Requirements
- Support for cloud hosting (Render, Railway, AWS)
- Environment-based configuration
- CORS configuration for multiple origins
- Session management with MongoDB store

---

## 2. Core Functional Requirements

### 2.1 Authentication & Authorization
**Requirements:**
- User registration with email/password
- Email verification via OTP
- Password reset functionality
- OAuth integration (Google, GitHub)
- JWT-based token authentication
- Role-based access control (User, Admin)
- Session management

**Key Features:**
- Secure password hashing (bcrypt)
- Token expiration and refresh
- Account verification workflow
- Admin authentication with 2FA

### 2.2 AI Code Generation
**Requirements:**
- Generate React applications from user prompts
- Support full-stack applications (React + Supabase)
- Streaming code generation for real-time updates
- Code enhancement and iterative improvements
- Website cloning from URLs
- Multi-model support (Claude Sonnet 4.5, Gemini Pro)

**Key Features:**
- Unified Agent Service for intelligent routing
- Real-time streaming via Server-Sent Events (SSE)
- Project file management
- Code quality optimization
- Prompt enhancement

### 2.3 Project Management
**Requirements:**
- Create and manage user projects
- Session-based project isolation
- File CRUD operations
- Project export (ZIP format)
- One-click deployment to Netlify
- Project versioning and history

**Key Features:**
- Project data persistence in MongoDB
- Real-time file updates
- Project metadata (title, explanation, setup instructions)
- Project sharing capabilities

### 2.4 Chat Assistant
**Requirements:**
- Conversational AI interface
- Multi-turn conversations with context
- Web search integration for real-time information
- Source citations and references
- Session-based chat history

**Key Features:**
- Perplexity API integration for web search
- Context-aware responses
- Message history persistence
- Streaming responses

### 2.5 Subscription & Payment Management
**Requirements:**
- Multiple subscription plans (Free, Starter, Business, Enterprise)
- Token-based usage tracking
- Payment gateway integration (PhonePe, Razorpay, Stripe)
- Order creation and management
- Payment webhook handling
- GST calculation for Indian users
- Coupon code support

**Key Features:**
- Token allocation by plan
- Usage tracking and limits
- Automatic subscription activation
- Payment status tracking
- Refund handling

### 2.6 User Management
**Requirements:**
- User profile management
- Subscription management
- Activity logging
- Token usage tracking
- Project listing and filtering

---

## 3. API Requirements

### 3.1 Authentication APIs
- `POST /auth/sign-up` - User registration
- `POST /auth/sign-in` - User login
- `POST /auth/logout` - User logout
- `POST /auth/send-verification-otp` - Send email OTP
- `POST /auth/verify-account` - Verify email
- `POST /auth/reset-password` - Password reset
- `GET /auth/github` - GitHub OAuth initiation
- `GET /auth/github/callback` - GitHub OAuth callback

### 3.2 Code Generation APIs
- `POST /api/generate` - Generate code (non-streaming)
- `POST /api/generate-code/stream` - Generate code with streaming
- `POST /api/create-fullstack-session` - Create project session
- `POST /api/enhance-chat` - Enhance existing code
- `POST /api/unified-agent` - Unified agent endpoint

### 3.3 Project Management APIs
- `GET /api/projects/:sessionId` - Get project
- `PUT /api/projects/:sessionId` - Update project
- `DELETE /api/projects/:id` - Delete project
- `GET /api/fetch-all-projects` - List all projects
- `POST /api/export/:sessionId` - Export project as ZIP
- `POST /api/deploy/:sessionId` - Deploy to Netlify

### 3.4 Chat APIs
- `POST /api/start-chat` - Start chat session
- `POST /api/chatResponse` - Get AI chat response
- `GET /api/chatHistory/:id` - Get chat history
- `GET /api/chat-sessions/:sessionId` - Get chat session

### 3.5 Subscription APIs
- `GET /api/subscription/all` - Get all plans
- `POST /api/subscription/my-subscription` - Get user subscription
- `POST /api/subscription/update-plan` - Update plan
- `POST /api/subscription/cancel` - Cancel subscription
- `GET /api/subscription/token-usage` - Get token usage

### 3.6 Payment APIs
- `POST /api/payments/create-order` - Create payment order
- `GET /api/payments/status/:orderId` - Get payment status
- `GET /api/payments/order/:orderId` - Get order details
- Webhook endpoints for payment callbacks

---

## 4. Database Requirements

### 4.1 Core Collections
- **Users** - User accounts and profiles
- **Projects** - Generated code projects
- **Chats** - Chat conversations and messages
- **ChatSessions** - Chat session management
- **ChatMessages** - Individual chat messages
- **Subscriptions** - User subscription plans
- **Orders** - Payment orders
- **Payments** - Payment transactions
- **Logs** - Activity logs
- **Enterprises** - Enterprise contact information
- **WaitingList** - Waiting list signups
- **APIs** - API key management

### 4.2 Data Relationships
- Users → Projects (One-to-Many)
- Users → Chats (One-to-Many)
- Users → Subscriptions (One-to-One)
- Users → Orders (One-to-Many)
- ChatSessions → ChatMessages (One-to-Many)
- Projects → Files (Embedded)

### 4.3 Data Requirements
- Indexing on frequently queried fields (userId, sessionId, email)
- Data validation at schema level
- Timestamps for all collections
- Soft delete support where applicable

---

## 5. Security Requirements

### 5.1 Authentication Security
- Password hashing with bcrypt (minimum 10 rounds)
- JWT tokens with expiration (1 hour)
- Secure session cookies (httpOnly, secure, sameSite)
- OTP expiration (24 hours)
- Rate limiting on authentication endpoints

### 5.2 API Security
- CORS configuration for allowed origins
- Input validation and sanitization
- SQL/NoSQL injection prevention
- XSS protection
- Rate limiting on API endpoints
- Helmet.js for HTTP headers security

### 5.3 Data Security
- Token validation before resource-intensive operations
- Subscription verification before code generation
- Activity logging for audit trail
- Sensitive data encryption
- Environment variable protection

### 5.4 Payment Security
- Payment gateway webhook signature verification
- Order ID validation
- Amount validation (min/max limits)
- Secure payment data handling
- PCI compliance considerations

---

## 6. Integration Requirements

### 6.1 External Services
- **OpenRouter API** - AI model access (Claude, Gemini)
- **Cloudinary** - Image and file storage
- **MongoDB Atlas** - Database hosting
- **Brevo (SMTP)** - Email service
- **Perplexity API** - Web search integration
- **Firecrawl** - Web scraping service
- **Netlify API** - Deployment service

### 6.2 Payment Gateways
- **PhonePe** - Indian payment gateway
- **Razorpay** - Indian payment gateway
- **Stripe** - International payment gateway
- **PayPal** - Planned integration

### 6.3 OAuth Providers
- **Google OAuth 2.0** - Google account authentication
- **GitHub OAuth** - GitHub account authentication

---

## 7. Performance Requirements

### 7.1 Response Times
- API response time: < 500ms (non-AI endpoints)
- Code generation streaming: Real-time chunks
- Database queries: Optimized with indexes
- File upload: < 5 seconds for images

### 7.2 Scalability
- Support for concurrent users
- Database connection pooling
- Efficient token checking mechanism
- Caching strategy for frequently accessed data

### 7.3 Resource Management
- Token usage tracking and limits
- File size limits for uploads
- Rate limiting on API endpoints
- Memory management for long-running operations

---

## 8. Non-Functional Requirements

### 8.1 Reliability
- Error handling and logging
- Graceful degradation
- Database backup strategy
- Failover mechanisms

### 8.2 Maintainability
- Modular code structure
- Comprehensive error messages
- Activity logging
- Code documentation

### 8.3 Monitoring & Logging
- Activity logging (user actions, errors, payments)
- Error tracking and reporting
- Performance monitoring
- Payment transaction logging

### 8.4 Compliance
- Data privacy compliance
- Payment gateway compliance
- Email service compliance (Brevo)

---

## 9. Deployment Requirements

### 9.1 Environment Configuration
- Development environment
- Staging environment
- Production environment
- Environment variable management

### 9.2 Build & Deployment
- Node.js runtime support
- npm package management
- Automated deployment pipeline
- Health check endpoints

### 9.3 Infrastructure
- Cloud hosting platform (Render, Railway, AWS)
- MongoDB Atlas or self-hosted MongoDB
- CDN for static assets (Cloudinary)
- SSL/TLS certificates

---

## 10. Future Enhancements

### 10.1 Planned Features
- Additional payment gateway integrations
- Advanced AI model support
- Real-time collaboration
- Project templates library
- Enhanced analytics dashboard
- API rate limiting per user tier
- Webhook support for external integrations

### 10.2 Scalability Improvements
- Microservices architecture consideration
- Redis caching layer
- Message queue for async operations
- Load balancing
- Database sharding strategy

---

## 11. Success Criteria

### 11.1 Functional Success
- ✅ All core features operational
- ✅ Authentication system working
- ✅ Code generation producing quality output
- ✅ Payment processing functional
- ✅ Project management complete

### 11.2 Performance Success
- ✅ API response times within targets
- ✅ Streaming generation working smoothly
- ✅ Database queries optimized
- ✅ Concurrent user support

### 11.3 Security Success
- ✅ No security vulnerabilities
- ✅ Authentication secure
- ✅ Payment processing secure
- ✅ Data protection in place

---

## 12. Dependencies & Constraints

### 12.1 External Dependencies
- OpenRouter API availability
- MongoDB connection stability
- Payment gateway uptime
- Cloudinary service availability

### 12.2 Technical Constraints
- Node.js version compatibility
- MongoDB version requirements
- API rate limits from external services
- Token usage limits per subscription tier

### 12.3 Business Constraints
- Payment gateway transaction fees
- AI API costs per request
- Storage costs (MongoDB, Cloudinary)
- Email service limits

---

## Appendix

### A. Key Files & Directories
- `backend/app.js` - Application entry point
- `backend/routes/` - API route handlers
- `backend/services/` - Business logic services
- `backend/models/` - Database schemas
- `backend/middleWares/` - Authentication and validation middleware
- `backend/config/` - Configuration files (email, passport)
- `backend/utils/` - Utility functions (token management, logging)

### B. Environment Variables Required
- `MONGO_URI` - MongoDB connection string
- `JWT_SECRET` - JWT token secret
- `OPENROUTER_API_KEY` - OpenRouter API key
- `CLOUDINARY_*` - Cloudinary credentials
- `GOOGLE_CLIENT_ID/SECRET` - Google OAuth
- `GITHUB_CLIENT_ID/SECRET` - GitHub OAuth
- `SMTP_*` - Email service credentials
- Payment gateway credentials (PhonePe, Razorpay, Stripe)
- `NETLIFY_TOKEN` - Netlify deployment token

---

**Document Status:** Active  
**Last Updated:** 2025  
**Owner:** Devplex Development Team

