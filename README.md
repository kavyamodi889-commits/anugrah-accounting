# Anugrah Accounting Service

**Clarity in Numbers. Confidence in Business.**  
Professional Accounting, Taxation, Business Registration & Financial Consultancy Platform.

- **Office:** Opp. Tirupati Petroleum, Anand Sojitra Road, Karamsad, Gujarat - 388325
- **Contact:** Mayur Patel (`+91 80006 87342` | `anugrah0369@gmail.com`)

## Architecture
- **Frontend (`client/`):** React 18, TypeScript, Vite, Tailwind CSS (Luxury Light Design System), Three.js / React Three Fiber / Drei (3D Hero), GSAP (5-Scene Cinematic Preloader & ScrollTrigger), Framer Motion, Recharts, Zod.
- **Backend (`server/`):** Node.js, Express, TypeScript, Prisma ORM, PostgreSQL, Zod validation, `HttpOnly` cookie sessions, SHA-256 hashed Email OTP authentication (Resend / Brevo / SMTP), private document storage.

## Quick Start
1. `npm run install:all`
2. Copy `server/.env.example` to `server/.env` and set `DATABASE_URL`, `JWT_SECRET`, and email provider credentials (`SMTP_*`, `RESEND_API_KEY`, or `BREVO_API_KEY`).
3. Initialize database:
   ```bash
   cd server
   npx prisma migrate dev --name init
   npm run prisma:seed
   ```
4. Run development servers:
   - Backend: `npm run dev:server`
   - Frontend: `npm run dev:client`
5. Production build: `npm run build`
