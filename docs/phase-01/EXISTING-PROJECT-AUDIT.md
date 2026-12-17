# Existing Project Audit — Anugrah Accounting

**Date:** 2026-12-13  
**Scope:** Complete audit of the original PHP 8.1 + MySQL codebase (Git commit `9743e33`) and the intermediate React + Node.js + PostgreSQL baseline (Git commit `6b1638f`).

---

## 1. Executive Summary

Anugrah Accounting Service is a professional accounting, taxation, and statutory compliance platform based in Karamsad, Gujarat. The original system was built as a monolithic PHP/MySQL application with 47 root `.php` scripts, 4 `includes/` files, `PHPMailer-master`, and an 82.5 KB MySQL dump (`anugrah_accounting (3).sql`).

In commit `6b1638f`, an initial v2.0 conversion migrated the application to React (Vite) + Express + `pg` (PostgreSQL). However, to meet the **Ultimate Master Development Prompt** standards (TypeScript, Prisma ORM, Luxury Light Design System `#F8F6F1` / `#C6A66B`, Three.js / React Three Fiber 3D Hero, Cinematic 5-Scene Video Preloader, Real Email OTP Authentication, Consultation Booking, Private Signed Document Access, Automated Tests, and Swagger/OpenAPI), a structured phase-by-phase modernization is required.

---

## 2. Genuine Company Identity & Assets Preserved

Extracted directly from original `index.php` (`9743e33`):
- **Brand Name:** Anugrah Accounting Service (`ANUGRAH`)
- **Contact Person:** Mayur Patel
- **Official Phone / WhatsApp:** `80006 87342` (`https://wa.me/918000687342`)
- **Official Email:** `anugrah0369@gmail.com`
- **Office Address:** Opp. Tirupati Petroleum, Anand Sojitra Road, Karamsad, Gujarat - 388325
- **Map Location:** Karamsad, Gujarat (`22.64737, 72.90174`)
- **Uploaded Assets:** Existing client uploads in `uploads/` (`bank_statements/`, `cma_documents/`, `fssai_documents/`, `msme_photos/`)

> **Rule:** No unverified awards, registration numbers, or fabricated statistics will be invented. Any missing profile/team/FAQ content will be clearly marked as editable admin content.

---

## 3. Page-by-Page Audit (Original PHP Baseline vs Current v2.0)

| Page / Module | Purpose | Original Dependencies | Current Issues / Gaps | Target Implementation |
|---|---|---|---|---|
| `index.php` | Public landing page, services overview, testimonials, contact & feedback | `includes/db.php`, `includes/auth.php`, `feedback`, `contact_messages` | Legacy dark-blue/orange Bootstrap UI; no 3D hero; no cinematic preloader; no dedicated About/FAQ/Legal pages | Luxury Light 3D Hero, Cinematic 5-Scene Preloader, GSAP/Framer Motion, genuine testimonials, FAQ, Contact |
| `user_login.php` / `forgot_password.php` | Client & Admin login, registration, OTP password reset | `users`, `admin_users`, `otp_verifications` | Legacy MD5/plaintext fallbacks; no email OTP on registration; no rate limiting or HttpOnly cookies | TypeScript Auth + Real Email OTP (Resend/Brevo/SMTP), hashed OTPs, HttpOnly cookies, rate limiting |
| `user_dashboard.php` | Client portal for tracking applications, documents, notifications | 8 service tables + `documents` + `user_notifications` | Basic table layout; lacks consultation booking & document request responses | Full Client Dashboard with profile, enquiries, consultations, secure document uploads/downloads |
| `*_form.php` (8 forms) | Service applications (Accounting, ITR, GST Reg, GST Returns, FSSAI, MSME, CMA, Tax Planning) | 8 separate MySQL tables | No dedicated SEO service detail pages (benefits, eligibility, required docs, FAQs) | Dedicated `/services/:slug` pages + unified enquiry & document upload workflow |
| `admin_dashboard.php` & `admin_*.php` (16 pages) | Admin control center | 16 separate PHP files with duplicated CRUD | No staff RBAC, no consultation calendar/conflict check, no CMS for FAQs/content, no Recharts analytics | Modular Admin Dashboard with RBAC, Recharts analytics, Consultation management, CMS, Audit logs |
| `email_service.php` / `whatsapp_sender.php` | Email & WhatsApp messaging | `PHPMailer-master`, `whatsapp_api_config.php` | Credentials/config mixed in PHP files; no delivery logs UI | Server-side Resend/Brevo/SMTP with `email_logs`, branded HTML templates, WhatsApp click-to-chat |
