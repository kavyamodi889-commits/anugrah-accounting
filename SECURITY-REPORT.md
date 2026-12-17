# Security Report — Anugrah Accounting

## Implemented Controls
1. **Password Security:** `bcryptjs` (cost 12) for all accounts; no plaintext or MD5 passwords in seed or runtime.
2. **Real Email OTP Security:** Cryptographically secure 6-digit codes (`crypto.randomInt`), SHA-256 hashed storage (`otp_hash`), 5-minute expiry, 60s resend cooldown, max 5 attempts, single-use invalidation, and rate limiting (`express-rate-limit`).
3. **Session Security:** `HttpOnly`, `SameSite=Lax`, `Secure` (in production) session cookies backed by SHA-256 hashed tokens in PostgreSQL `sessions` table for server-side revocation.
4. **Private Document Protection:** Uploaded files are stored in `server/private_uploads/` (not exposed via static URL), restricted to PDF/JPG/PNG/WEBP, and served only via authenticated ownership/role-checked `GET /api/documents/:id/download` with `DocumentAccessLog` auditing.
5. **Input Validation & Error Handling:** Zod validation on API bodies; centralized `errorHandler` prevents stack-trace leakage.
6. **RBAC:** Role & permission guards (`SUPER_ADMIN`, `ADMIN`, `STAFF`, `CUSTOMER`).
