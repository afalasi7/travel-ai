# Travel Itinerary AI

Travel Itinerary AI is a Vite + React trip planner with Supabase auth, a trip dashboard, an itinerary workspace, and AI chat refinement.

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY` for browser auth.
4. Set any API server variables needed by the backend route layer.
5. Start the app with `npm run dev`.

## Required services

- A Supabase project for authentication.
- The local API server used by `npm run dev:api`.
- OpenRouter credentials for the chat route if you want the AI planner flow active.

## Test commands

- `npm test`
- `npm run test:e2e`

## E2E notes

- `npm run test:e2e` expects the frontend to be running at `E2E_BASE_URL` or `http://127.0.0.1:4173`.
- The authenticated workspace flow also needs `E2E_EMAIL`, `E2E_PASSWORD`, and `E2E_TRIP_ID`.
- Without those variables, the login-page smoke test still runs and the authenticated flow is skipped with a clear reason.

## Manual verification checklist

1. Sign up with a test user.
2. Create a trip from the dashboard.
3. Open the workspace and ask the AI to generate or refine the itinerary.
4. Reload and confirm the trip workspace still opens correctly.
5. Confirm the workspace loads and the chat panel accepts input without client-side errors.
