# Production Deployment Guide

## Option A: Single-Service Docker Deployment (Render)
1. Push repository to GitHub (`main` branch).
2. On Render, create a new **Blueprint** using `render.yaml`.
3. Render provisions `anugrah-db` (Managed PostgreSQL) and builds `Dockerfile` (React Vite `client/dist` + TypeScript `server/dist`).
4. Set required environment variables in Render Dashboard:
   - `EMAIL_PROVIDER` (`resend` | `brevo` | `smtp`)
   - `RESEND_API_KEY` / `BREVO_API_KEY` or `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`
   - `EMAIL_FROM`
   - `CLIENT_URL` (your production HTTPS domain)

## Option B: Split Deployment (Vercel Frontend + Render/Railway Backend)
1. Deploy `client/` to Vercel (`npm run build`, output `dist`, rewrite `/api/*` to your backend URL or set `VITE_API_URL`).
2. Deploy `server/` to Render or Railway with `DATABASE_URL`, `JWT_SECRET`, and `CLIENT_URL=https://your-vercel-domain.vercel.app`.
