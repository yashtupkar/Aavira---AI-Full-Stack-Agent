NODE_ENV=development
PORT=5000
BACKEND_URL=http://localhost:5000
FRONTEND_URL=http://localhost:5173

MONGO_URI=your_mongodb_uri
JWT_SECRET=replace_with_a_long_random_secret

OPENROUTER_API_KEY=your_openrouter_api_key
PERPLEXITY_API_KEY=your_perplexity_api_key

BREVO_API_KEY=your_brevo_api_key
SENDER_EMAIL=noreply@yourdomain.com

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

PAYU_KEY=your_merchant_key
PAYU_SALT=your_merchant_salt
PAYU_ENV=TEST

PHONEPE_MERCHANT_ID=PGTESTPAYUAT86
PHONEPE_SALT_KEY=96434309-7796-41e5-89b9-e48e401a78da
PHONEPE_SALT_INDEX=1
PHONEPE_ENV=TEST

GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GITHUB_CALLBACK_URL=http://localhost:5000/auth/github/callback

PUBLISH_BASE_DOMAIN=devplex.in
NETLIFY_TOKEN=your_netlify_token
INVITE_EXPIRY_DAYS=7

PUPPETEER_EXECUTABLE_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe"# Devplex AI — New Developer Installation Guide

This guide gets a new developer from zero to a working local environment in one pass. It covers prerequisites, installation, environment configuration, and verification steps for both the frontend (React + Vite) and backend (Express + MongoDB).

## Overview

- Frontend: React 18 + Vite, Node 20.x, runs on `http://localhost:5173`
- Backend: Express, MongoDB, runs on `http://localhost:5000`
- Integrations: OpenRouter (LLM), Brevo (email), Cloudinary (uploads), PayU (payments), GitHub OAuth, Google OAuth

## Prerequisites

- Node.js `20.x` and Git
- MongoDB (local or Atlas URI)
- Google Chrome (for Puppeteer-based scraping on Windows)
- Optional: Docker Desktop (if you prefer containerized backend)
- Accounts/keys
  - OpenRouter API key
  - Brevo API key
  - Cloudinary cloud name/api key/secret
  - PayU merchant key & salt (TEST or LIVE)
  - GitHub OAuth client ID/secret
  - Google OAuth client ID

## Installation

1. Clone the repository

```powershell
git clone <YOUR_REPO_URL> c:\Users\yasht\OneDrive\Desktop\DevplexAi
cd c:\Users\yasht\OneDrive\Desktop\DevplexAi
```

2. Install frontend dependencies

```powershell
cd frontend
npm install
```

3. Install backend dependencies

```powershell
cd ..\backend
npm install
```

## Environment Configuration

Create the following `.env` files with your values. Do not commit secrets.

### Frontend (`frontend/.env`)

```env
VITE_BASE_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=<your_google_oauth_client_id>
VITE_ENABLE_FREE_MODEL=true
```

Notes:

- `VITE_BASE_URL` must point to the backend URL.

### Backend (`backend/.env`)

```env
# Core
PORT=5000
MONGO_URI=<your_mongodb_uri>
JWT_SECRET=<random_long_secret>
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:5000

# AI / Integrations
OPENROUTER_API_KEY=<your_openrouter_api_key>

# Email (Brevo)
BREVO_API_KEY=<your_brevo_api_key>
SENDER_EMAIL=<noreply@yourdomain.com>

# Cloudinary uploads
CLOUDINARY_CLOUD_NAME=<cloud_name>
CLOUDINARY_API_KEY=<api_key>
CLOUDINARY_API_SECRET=<api_secret>

# Payments (PayU)
PAYU_KEY=<merchant_key>
PAYU_SALT=<merchant_salt>
PAYU_ENV=TEST   # or LIVE

# OAuth (GitHub)
GITHUB_CLIENT_ID=<github_client_id>
GITHUB_CLIENT_SECRET=<github_client_secret>
GITHUB_CALLBACK_URL=http://localhost:5000/auth/github/callback

# Puppeteer (Windows only, if web scraper fails)
PUPPETEER_EXECUTABLE_PATH="C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
```

Notes:

- Mongo connection uses `MONGO_URI`
- Session/JWT use `JWT_SECRET`
- `FRONTEND_URL` controls OAuth redirects back to the app
- Cloudinary keys enable file uploads
- PayU keys control test/live payment flows

## Running Locally

1. Start backend (Terminal A)

```powershell
cd c:\Users\yasht\OneDrive\Desktop\DevplexAi\backend
npm run dev
```

Health check:

- Open `http://localhost:5000/` → should respond with a simple message

2. Start frontend (Terminal B)

```powershell
cd c:\Users\yasht\OneDrive\Desktop\DevplexAi\frontend
npm run dev
```

Open `http://localhost:5173` in the browser.

## Optional: Docker for Backend

```powershell
cd c:\Users\yasht\OneDrive\Desktop\DevplexAi\backend
docker build -t devplex-backend .
docker run --env-file .env -p 5000:8080 devplex-backend
```

The container listens on `8080` internally and is mapped to `5000` on the host.

## Quality Checks

Frontend lint:

```powershell
cd c:\Users\yasht\OneDrive\Desktop\DevplexAi\frontend
npm run lint
```

Frontend build and preview:

```powershell
npm run build
npm run preview
```

## Troubleshooting

- Node version mismatch: ensure `node -v` returns `20.x`
- CORS blocked: verify `FRONTEND_URL` and run the frontend on port `5173`
- Mongo connection errors: check `MONGO_URI` and database availability
- Email failures: validate `BREVO_API_KEY` and `SENDER_EMAIL`
- Cloudinary upload errors: verify credentials and file types
- OpenRouter errors: set `OPENROUTER_API_KEY` and respect rate limits
- Puppeteer on Windows: set `PUPPETEER_EXECUTABLE_PATH` to Chrome

## Quick Verification Checklist

- Backend responds at `http://localhost:5000`
- Frontend loads at `http://localhost:5173`
- Google/GitHub OAuth sign-in flows redirect correctly
- Upload endpoint returns Cloudinary URL
- PayU test order creates and redirects to success/failure pages

## Security Best Practices

- Never commit `.env` or API secrets
- Use per-developer keys for local testing
- Rotate sensitive keys regularly
