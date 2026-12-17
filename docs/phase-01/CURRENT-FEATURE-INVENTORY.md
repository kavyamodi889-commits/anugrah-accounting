# Current Feature Inventory — Anugrah Accounting

## 1. Public & Marketing Features
- **Landing Page:** Hero, 8 service cards with category filtering (`All`, `Tax`, `Registration`, `Compliance`), About section, Client Testimonials (`feedback` where `is_published = 1`), Contact Us form (`contact_messages`), Feedback submission form.
- **Missing in Current v2.0:** Dedicated About Us page, dedicated SEO Service Detail pages (`/services/:slug`), FAQ page, Legal pages (Privacy Policy, Terms & Conditions, Refund Policy), Floating WhatsApp click-to-chat button, Google Maps embed, 3D Hero, Cinematic Preloader.

## 2. Authentication & Security Features
- **Current v2.0:** JWT in `localStorage`, unified login (`admin_users` + `users`), user registration without email verification, OTP password reset (`otp_verifications` with plaintext OTP and `devOtp` fallback in dev).
- **Missing for Production:**
  - Real Email OTP verification during registration (pending user -> verified activation).
  - Cryptographically hashed OTP storage, 5-minute expiry, resend cooldown, max attempts, rate limiting.
  - HttpOnly secure cookie sessions + `sessions` table revocation.

## 3. Core Business Services (8 Modules)
1. **Accounting & Bookkeeping** (`accounting_services`)
2. **Income Tax Return Filing** (`income_tax_returns` + bank statement upload)
3. **GST Registration** (`gst_registrations`)
4. **GST Return Filing** (`gst_returns`)
5. **FSSAI Food Licence** (`fssai_licences` + turnover-based licence type trigger + rent agreement upload)
6. **MSME / Udyam Registration** (`msme_registrations` + passport photo upload)
7. **CMA Data & Project Report** (`cma_data` + 3-year ITR & loan statement uploads)
8. **Tax Planning & Advisory** (`tax_planning`)

## 4. Client & Admin Portal Features
- **Client Dashboard:** Stats summary, unified application list, document list, notifications, profile update.
- **Admin Dashboard:** Overview counts, recent activity log, Users CRUD + CSV export + bulk email, unified service management modal (status, staff assignment, notes, licence/GSTIN numbers), Documents upload/verify/delete, Messages, Feedback publish/hide, Notifications, Settings.
- **Missing for Target Platform:** Consultation booking with conflict prevention, Document Request workflow (`document_requests` + signed/authorized downloads), Staff RBAC (`roles`, `permissions`), CMS (`faqs`, `website_settings`), Recharts analytics, Audit logs viewer, Swagger/OpenAPI docs.
