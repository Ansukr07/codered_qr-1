# Serverless deployment

The current application is a React SPA built with Vite in `client/`. Vercel serves the static build from `client/dist` and routes `/api/*` to `api/index.js`, which runs the Express application in `backend/src/` as a serverless function. Supabase provides the database and participant OTP service. No separate persistent Node server is needed in production.

Deploy from the repository root using `vercel.json`. Configure `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `JWT_SECRET`, `NFC_TOKEN_ENCRYPTION_KEY`, `PUBLIC_APP_URL`, and `CLIENT_ORIGINS` in the Vercel project. Configure email delivery in Supabase Auth for participant OTP.

For local development, run `npm run dev` in `backend/` and `client/`, then open `http://localhost:5173`.

See `MIGRATION_REACT_EXPRESS_SUPABASE.md` for verification steps.
