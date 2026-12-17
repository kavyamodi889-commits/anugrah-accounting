# Testing Report — Anugrah Accounting

## Automated Test Suite (`server/tests/api.test.ts`)
- **Framework:** Vitest + Supertest
- **Coverage:**
  - Cryptographic 6-digit OTP generation & SHA-256 hashing verification
  - `GET /api/health` endpoint verification
  - `GET /api/docs.json` OpenAPI 3.0 specification verification
  - Zod validation rejection (`400`) on invalid registration input
  - Unauthenticated (`401`) access enforcement across protected endpoints (`/api/auth/me`, `/api/enquiries`, `/api/documents`, `/api/user/dashboard`, `/api/admin/dashboard`)

## Build & TypeScript Verification
- `server`: `npx tsc --noEmit` & `npm run build`
- `client`: `tsc --noEmit && vite build` (with route-level `React.lazy` & `manualChunks`)
