# Private AI assistant setup

The frontend and AI backend are separate services. GitHub Pages can host the existing static frontend, but it cannot run this backend. Deploy the `backend/` directory to a Node.js host that supports outbound HTTPS requests. Configure the frontend's `VITE_AI_API_URL` to that backend's public HTTPS URL when building the frontend.

## Backend configuration

1. Install Node.js 20 or newer on the backend host. The backend uses Node built-ins and needs no production npm dependencies.
2. Copy `backend/.env.example` to `backend/.env` for local development, or enter the variables directly in the hosting provider's secret/environment settings. Never commit `.env` files.
3. Generate a password hash locally with `node backend/scripts/hash-password.mjs`. Use a unique password of at least 12 characters. Put only the printed `scrypt$...` hash in `AI_USER_PASSWORD_HASH`.
4. Generate a session secret, for example with `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"`, and set `SESSION_SECRET`.
5. Set `OPENAI_API_KEY` using the provider's secret manager and choose an enabled `OPENAI_MODEL`. The key stays on the backend and is never sent to the browser.
6. Set `FRONTEND_ORIGIN` to the exact deployed site origin, without a path (for example `https://yourname.github.io`). For local Vite, use `http://localhost:5173`.
7. Set `PORT` if required by the host. Start locally with `cd backend && npm start` (or `node src/server.mjs`).

Required variables: `OPENAI_API_KEY`, `OPENAI_MODEL`, `AI_USER_PASSWORD_HASH`, `SESSION_SECRET`, `FRONTEND_ORIGIN`, and `PORT`. The service returns a health status at `/health`; it reports whether an API key is configured but does not disclose it.

## Frontend build and deployment

Set `VITE_AI_API_URL` to the backend URL in the frontend build environment, then run `npm run build` and publish the generated `dist/` folder to GitHub Pages as usual. This variable is a public endpoint address, not a credential. Set CORS `FRONTEND_ORIGIN` to the browser's site origin (GitHub project pages still use the origin `https://yourname.github.io`, not `/BEE-LAB-SIMULATION`). For local development, create a root `.env.local` with `VITE_AI_API_URL=http://localhost:8787` and set backend `FRONTEND_ORIGIN=http://localhost:5173`.

The assistant login is accessible at `/#/ai` (this project uses hash-based routing for GitHub Pages). The access token expires after 15 minutes and lives only in React memory; refreshing requires signing in again. Protected AI requests require the signed token. The backend rate limits login and AI requests, validates chat input, uses a strict configured CORS origin, and returns generic provider errors without forwarding provider response details. Rate-limit counters are in memory per backend process; use one backend instance for this initial deployment.

## Calculation boundary

The assistant can explain concepts and show educational reasoning. Its arithmetic is generated text and is not a checked BEE LAB result. The existing deterministic numerical solvers remain unchanged and are the source for verified calculations. The AI system instruction tells the model to preserve this distinction.

## Checks

From the project root, `npm run build` builds the frontend. Run `cd backend && npm test` for backend checks covering health/missing key, invalid password, unauthenticated access, request validation and CORS. The tests do not call OpenAI. A successful build or health check does not mean live AI is available: configure a real API key, enabled model, password hash, session secret, deployed backend and frontend URL, then test a signed-in request.
