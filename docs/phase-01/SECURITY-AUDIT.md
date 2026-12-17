# Security Audit — Anugrah Accounting

## 1. Vulnerabilities Identified in Original PHP & Current v2.0 Baseline

| Severity | Finding | Location | Remediation Plan |
|---|---|---|---|
| **Critical** | Plaintext / MD5 password hashes in seed & legacy DB | `admin_users` (`admin123`, `12345`), `users` (MD5) | Enforce `bcrypt` / `argon2id` hashing for all accounts; remove plaintext/MD5 seeds. |
| **High** | Plaintext OTPs stored in `otp_verifications` & `devOtp` returned in non-prod | `server/routes/auth.js` | Store cryptographically hashed OTPs (SHA-256 / bcrypt), enforce 5-min expiry, max 5 attempts, resend cooldown, and never return OTP in API responses. |
| **High** | Uploaded documents served via public `/uploads` static route | `server/server.js` | Move sensitive client documents to private storage; serve only via authenticated, authorized `/api/documents/:id/download` with signed/scoped tokens and `document_access_logs`. |
| **High** | JWT stored in `localStorage` (XSS exposure) | `client/src/api/client.js` | Migrate to `HttpOnly`, `Secure`, `SameSite=Lax` cookies backed by a `sessions` table for server-side revocation. |
| **Medium** | No rate limiting on `/api/auth/*` or `/api/public/contact` | `server/routes/auth.js` | Add `express-rate-limit` per IP/email on login, OTP request, OTP verify, and contact endpoints. |
| **Medium** | No MIME/magic-byte verification or executable blocking on `multer` uploads | `server/utils/upload.js` | Whitelist extensions & MIME types (`.pdf`, `.png`, `.jpg`, `.jpeg`), enforce 5–10 MB limits, sanitize filenames, reject executables. |
| **Medium** | Missing Zod input validation & standardized error handling | `server/routes/*.js` | Add Zod schemas on every API route + centralized error handler that hides internal stack traces. |
