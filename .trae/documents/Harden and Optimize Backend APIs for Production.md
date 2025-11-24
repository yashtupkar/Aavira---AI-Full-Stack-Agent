## Objectives
- Secure all endpoints with modern best practices (auth, headers, validation, rate limits).
- Improve data transfer speed and throughput (compression, pagination, efficient queries, caching).
- Make the backend production-ready (reliability, observability, graceful shutdown, consistent config).

## Current State Summary
- Framework: Express (`backend/app.js`).
- Auth: JWT via `Authorization: Bearer` (`backend/middleWares/authMiddleware.js`), Google/GitHub logins (`backend/routes/auth.js`, `backend/config/passport.js`).
- DB: MongoDB with Mongoose (`backend/Database/DB-connection.js`), rich indexes across models.
- CORS: strict allow-list in `backend/app.js`.
- Rate limiting: present only on payments and openrouter routes; no global limiter.
- Streaming: SSE endpoints in `backend/routes/Chat.js` and `backend/routes/webScraper.js`.
- Gaps: no global error handler; Helmet not applied; no compression; limited validation; plaintext password emails; JWT cookie misaligned; `trust proxy` missing; no graceful shutdown; console logging only.

## Security Hardening
1. Security headers
- Add `helmet()` in `backend/app.js` with tuned config: `contentSecurityPolicy` (report-only initially), `hsts`, `referrerPolicy`, `crossOriginResourcePolicy`, `frameguard`.
- Reference: `backend/app.js` before route mounts.

2. Authentication and authorization
- Enforce verified accounts: modify `authMiddleware` to reject users with `isAccountVerified === false` for protected routes.
- Align token transport: remove the unused JWT cookie set in `/auth/sign-in` and use only the `Authorization` header, or extend `authMiddleware` to also read HTTP-only cookie consistently.
- Shorten JWT TTL and introduce refresh tokens for long-lived sessions (optional, staged rollout).
- References: `backend/middleWares/authMiddleware.js`, `backend/routes/auth.js`.

3. Credential safety
- Stop emailing plaintext passwords in admin flow; replace with a “set password” link containing a short-lived token.
- Do not persist GitHub `accessToken` in DB unless necessary; if needed, encrypt at rest or reduce scopes and purge quickly.
- References: `backend/routes/userRoute.js` (plaintext email), `backend/config/passport.js` (token persistence), `backend/routes/auth.js`.

4. Request validation
- Use `express-validator` (already installed) or Zod for schema-based validation on all write endpoints: auth, payments, scraper, projects, APIs.
- Create small reusable validators and apply them in routes via middleware.
- References: all files under `backend/routes/*.js` (e.g., `auth.js`, `paymentRoute.js`, `webScraper.js`).

5. Rate limiting and abuse protection
- Add a global baseline limiter (e.g., 100 req/15min per IP) and stricter per-route limits for auth and OTP endpoints.
- Integrate Redis store (`rate-limit-redis`) for distributed rate limiting if deployed behind multiple instances.
- Reference: `backend/app.js` and existing patterns in `backend/routes/paymentRoute.js`.

6. CORS and CSRF
- Centralize allowed origins via env; keep strict methods/headers.
- If cookies/sessions are used cross-site, add CSRF protection (double-submit cookie or `csurf`) for state-changing endpoints.
- Reference: `backend/app.js` CORS block.

## Performance Improvements
1. Response compression
- Add `compression()` middleware (gzip; optionally Brotli) in `backend/app.js` before routes.

2. Efficient queries
- Standardize `.lean()` and `.select(...)` on read-heavy endpoints; ensure pagination on list endpoints (`fetch-all-projects`, logs, activities, chats).
- Audit N+1 risks within aggregations and ensure indexes support common filters/sorts.
- References: `backend/routes/Chat.js`, `backend/routes/logRoute.js`, `backend/routes/adminTokenUsage.js`.

3. Caching layer (optional but recommended)
- Introduce Redis for caching frequently read, low-volatility data (e.g., models list `/api/web-search/models`, usage analytics snapshots) with short TTLs.

4. Streaming robustness
- Add SSE heartbeats for long streams and handle client disconnects (`req.on('close')`) to stop DB writes.
- Reference: SSE routes in `backend/routes/Chat.js` and `backend/routes/webScraper.js`.

## Reliability and Operations
1. Global error handling
- Add centralized Express error middleware to standardize error responses and scrub sensitive details.
- Replace per-route `try/catch` with an async wrapper and `next(err)` to the global handler.
- Reference: `backend/app.js` (add `app.use((err, req, res, next) => ...))`).

2. Logging and observability
- Integrate structured logging (e.g., Pino) with request logging middleware and correlation IDs.
- Keep `activityLogger` for domain events; route logs through the logger instead of `console`.
- Export logs in JSON for ingestion; add minimal metrics (counters for requests, errors, latency) and an internal `/metrics` endpoint if feasible.

3. Graceful shutdown
- Add `SIGTERM/SIGINT` handlers to stop accepting new connections, finish inflight requests, and close DB connections.
- Reference: `backend/app.js` server start section (lines ~138–142).

4. Production config
- Set `app.set('trust proxy', 1)` in `backend/app.js` when behind a proxy/CDN.
- Validate envs at startup with a small config module; fail fast if required vars missing.
- Normalize cookie flags across session and any token cookies.

## Implementation Outline (Targeted File Changes)
- `backend/app.js`
  - Add `helmet`, `compression`, global rate limiter, `app.set('trust proxy', 1)`, error middleware, graceful shutdown, env-driven CORS.
- `backend/middleWares/authMiddleware.js`
  - Enforce verified accounts; optionally support JWT from HTTP-only cookie.
- `backend/routes/auth.js`
  - Remove JWT cookie or make middleware read it; stop issuing JWT on unverified signup; replace plaintext password email with reset link flow.
- `backend/routes/userRoute.js`
  - Remove plaintext password from emails; use password-set token.
- `backend/config/passport.js`
  - Avoid persisting `githubAccessToken` or encrypt at rest; sanitize callback redirects.
- `backend/routes/*`
  - Apply validators; ensure pagination and `.lean()`/`.select(...)` on reads; add SSE heartbeats on streaming routes.
- New minimal utilities (only if needed): `utils/validators`, `utils/logger`, `middlewares/asyncHandler`.

## Validation Plan
- Add smoke and integration tests for auth, payments, streaming routes using `supertest`.
- Run with staging env; verify headers (Helmet), compression (response `Content-Encoding`), rate limits, CORS behavior, and graceful shutdown.

## Deliverables
- Hardened endpoints with standardized security and performance policies.
- Structured logging and global error handling.
- Reliable startup/shutdown and env validation.
- Documentation snippets in code comments for future maintenance (kept minimal).