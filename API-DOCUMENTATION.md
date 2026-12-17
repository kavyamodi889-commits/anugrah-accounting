# API Documentation

Interactive OpenAPI 3.0 specification is served at `GET /api/docs.json`.

## Key Endpoints
- **Health:** `GET /api/health`
- **Auth & Email OTP:**
  - `POST /api/auth/register` (creates `PENDING` user + sends 6-digit OTP)
  - `POST /api/auth/verify-email` (verifies hashed OTP, activates account, sets `HttpOnly` cookie)
  - `POST /api/auth/resend-otp`
  - `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
  - `POST /api/auth/forgot-password`, `POST /api/auth/verify-reset-otp`, `POST /api/auth/reset-password`
- **Public:** `GET /api/public/services`, `GET /api/public/services/:slug`, `GET /api/public/feedback`, `POST /api/public/contact`, `GET /api/public/faqs`, `GET /api/public/settings`
- **Enquiries:** `GET /api/enquiries`, `POST /api/enquiries`, `GET /api/enquiries/:id`, `PATCH /api/enquiries/:id`, `POST /api/enquiries/:id/assign`, `POST /api/enquiries/:id/document-requests`
- **Private Documents:** `GET /api/documents`, `POST /api/documents`, `GET /api/documents/:id/download`, `PATCH /api/documents/:id/status`
- **Consultations:** `GET /api/consultations`, `POST /api/consultations` (with slot conflict check), `PATCH /api/consultations/:id`
- **Admin:** `GET /api/admin/dashboard`, `GET /api/admin/customers`, `GET /api/admin/staff`, `GET /api/admin/testimonials`, `PATCH /api/admin/testimonials/:id`, `GET /api/admin/faqs`, `POST /api/admin/faqs`, `PATCH /api/admin/settings`, `GET /api/admin/audit-logs`, `GET /api/admin/email-logs`
