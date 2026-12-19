# Backend Review & Security Roadmap

## Scope

This document captures backend flaws, their impact, and practical fixes, plus a roadmap of major security and reliability upgrades with suggested tech stack choices.

---

## Major Flaws & Fixes

### 1) Unprotected User Management Endpoints

- Evidence: `backend/routes/userRoute.js` exposes create/update/delete and fetch-all without auth or admin checks
- Impact: Account creation, user enumeration, privilege abuse, and data deletion by any client
- Fix: Require auth middleware + admin authorization for admin routes, enforce ownership checks for user-specific data, and strip privileged fields from non-admin updates

### 2) Impersonation via Client-Supplied userId in Chat Generation

- Evidence: `backend/routes/Chat.js` `/start-chat` accepts `userId` from request body without auth
- Impact: Attackers can impersonate any user and generate projects under their account
- Fix: Require auth and derive `userId` from `req.user._id`, reject mismatches

### 3) Token Enforcement Bypass for Generation

- Evidence: `/start-chat` does not check or deduct tokens
- Impact: Unlimited generation without subscription limits
- Fix: Use token checks before generation and deduct tokens based on actual usage

### 4) Public Order Data Access

- Evidence: `/api/payments/order/:orderId` and `/api/payments/status/:orderId` are unauthenticated
- Impact: Order data can be enumerated and accessed by unauthorized users
- Fix: Require auth and verify order ownership, or use short-lived signed access tokens

### 5) Privilege Escalation via Public create-user

- Evidence: `create-user` accepts `role` and `isAccountVerified` without admin guard
- Impact: Users can create admin accounts or bypass verification
- Fix: Make `create-user` admin-only and hard-validate role input

### 6) Missing Global Hardening and Error Controls

- Evidence: `backend/app.js` lacks security headers, request size limits, rate limiting, centralized error handling
- Impact: Higher exposure to common attacks and inconsistent error responses
- Fix: Add Helmet, per-route body size limits, rate limiting, and centralized error handling

### 7) Sensitive Data in Logs

- Evidence: `paymentRoute.js` logs a PayU hash string
- Impact: Secret leakage into logs and monitoring systems
- Fix: Remove or redact sensitive values and add structured logging with PII redaction

---

## Major Updates to Implement

### 1) Access Control Hardening

- Solution: Add auth middleware to all protected routes, enforce admin-only access, and verify ownership on user-scoped resources
- Tech Stack: JWT middleware, role guard middleware, Mongoose query scoping

### 2) Global Rate Limiting and Abuse Protection

- Solution: Apply global rate limits and stricter limits on auth, payments, and AI endpoints; add burst control and IP + user-based limits
- Tech Stack: `express-rate-limit`, Redis store (`rate-limit-redis`, `ioredis`)

### 3) Input Validation and Schema Enforcement

- Solution: Validate and sanitize all request payloads before database writes and external API calls
- Tech Stack: `zod` + `zod-express-middleware` or `joi` + `celebrate`

### 4) Security Headers and Request Size Limits

- Solution: Enforce secure headers and limit request body size to prevent abuse
- Tech Stack: `helmet`, `express.json({ limit })`

### 5) Centralized Error Handling and Safe Responses

- Solution: Central error handler, consistent error shape, and remove stack traces in production
- Tech Stack: Express error middleware, structured logger

### 6) Payment Webhook Verification and Idempotency

- Solution: Verify gateway signatures, enforce order ownership, add idempotency keys to avoid duplicate processing
- Tech Stack: Gateway SDKs, Redis for idempotency keys

### 7) Token Enforcement for AI Endpoints

- Solution: Pre-check subscription status and remaining tokens, deduct tokens from actual usage metadata
- Tech Stack: Existing `userTokenManager`, model usage logs, token usage schema

### 8) File Upload Validation and Content Controls

- Solution: Enforce file type, size, and content checks before Cloudinary upload
- Tech Stack: `multer` limits, Cloudinary unsigned presets, file type detection (`file-type`)

### 9) Logging with PII Redaction

- Solution: Replace console logs with structured logs and redact secrets and PII
- Tech Stack: `pino` + `pino-http`, redaction config

### 10) Observability and Health Metrics

- Solution: Expose health and metrics endpoints, add dashboards for latency, errors, and token usage
- Tech Stack: `prom-client`, Grafana + Prometheus, OpenTelemetry

### 11) Secrets and Environment Segregation

- Solution: Separate dev/staging/prod configs, enforce secret rotation and minimum privileges
- Tech Stack: `.env` + secret manager (AWS Secrets Manager, Doppler, or Vault)

### 12) Data Indexing and Retention

- Solution: Add indexes on frequent queries and set TTL on ephemeral collections
- Tech Stack: Mongoose indexes, MongoDB TTL indexes

---

## Developer Tasks with File References

### 1) Protect User Management Routes

- Files: `backend/routes/userRoute.js`, `backend/middleWares/authMiddleware.js`
- Implement: Apply auth middleware to all routes and add an admin-only guard for create/update/delete and fetch-all
- How it works: Requests include a JWT, middleware validates it, and admin-only routes verify role before executing database operations

### 2) Enforce Auth on Chat Generation

- Files: `backend/routes/Chat.js`, `backend/middleWares/authMiddleware.js`
- Implement: Require auth on `/start-chat` and derive userId from `req.user._id`
- How it works: The server trusts the JWT payload instead of the request body, preventing user impersonation

### 3) Token Checks for AI Generation

- Files: `backend/routes/Chat.js`, `backend/utils/userTokenManager.js`, `backend/models/TokenUsageLog.js`
- Implement: Call `checkUserTokens` before generation and `deductUserTokens` after usage is known
- How it works: Each request verifies remaining tokens; on success, usage is logged and tokens are decremented

### 4) Secure Payment Order Access

- Files: `backend/routes/paymentRoute.js`, `backend/middleWares/authMiddleware.js`
- Implement: Require auth on order/status endpoints and verify order ownership
- How it works: Only the order owner or admin can view order data, reducing exposure

### 5) Add Rate Limiting

- Files: `backend/app.js`
- Implement: Add a global rate limiter and stricter limits for auth, payments, and AI endpoints
- How it works: Requests are throttled per IP and optionally per user, blocking abusive patterns early

### 6) Add Security Headers and Body Limits

- Files: `backend/app.js`
- Implement: Add `helmet` and set JSON/body size limits
- How it works: Default security headers reduce attack surface, and large payloads are rejected early

### 7) Centralize Error Handling

- Files: `backend/app.js`
- Implement: Add a centralized error handler and normalize error responses
- How it works: Errors flow through a single middleware, making responses consistent and safe

### 8) Remove Sensitive Logging

- Files: `backend/routes/paymentRoute.js`
- Implement: Remove the PayU hash log and replace with safe, structured logs
- How it works: Only non-sensitive metadata is logged, preventing secret leakage

### 9) File Upload Validation

- Files: `backend/multer/upload.js`
- Implement: Enforce file size and type checks before Cloudinary upload
- How it works: Uploads are rejected if they exceed limits or are not in the allowed MIME list

---

## Implementation Order

1. Access control hardening and token enforcement
2. Rate limiting and input validation
3. Security headers, request limits, and centralized error handling
4. Payment webhook verification and idempotency
5. Logging, metrics, and tracing
6. File upload controls and data retention policies

---

## Developer Notes

Use this file as a checklist during backend refactors. Update the status of each item as it is implemented and verified.
