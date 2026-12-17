# Migration Roadmap & Architecture Blueprint — Anugrah Accounting

## 1. Target Full-Stack Architecture
- **Frontend (`client/`):** React 18 + TypeScript + Vite + Tailwind CSS + React Router DOM + TanStack Query + React Hook Form + Zod + Three.js / React Three Fiber / Drei + GSAP (ScrollTrigger) + Framer Motion + Recharts + Lucide React.
- **Backend (`server/`):** Node.js + Express + TypeScript + Prisma ORM + Zod validation + `express-rate-limit` + `helmet` + `cookie-parser` + Swagger/OpenAPI + Resend/Brevo/Nodemailer.
- **Database:** PostgreSQL managed via Prisma Migrations (`prisma/schema.prisma`), preserving all existing client/service data.

## 2. Original 3D Landing Page Concept (Phase 05)
- **Theme:** Architectural financial precision in Luxury Light (`#F8F6F1` ivory canvas, `#C6A66B` champagne gold, `#29252D` deep charcoal).
- **3D Hero Sculpture:** A custom procedural Three.js composition built with React Three Fiber & Drei:
  - Interlocking brushed champagne-gold geometric rings symbolizing continuity and compliance.
  - Translucent frosted-ivory ledger planes & subtle ascending bar pillars representing financial clarity and growth.
  - Soft studio three-point lighting + contact shadows + subtle mouse-driven parallax (desktop) and auto-orbit float.
  - Automatic graceful fallback to a refined static editorial illustration if WebGL is unavailable or `prefers-reduced-motion` is enabled.

## 3. Cinematic 5-Scene Video-Style Loading Storyboard (Phase 04)
- **Scene 01 (0.0s–1.2s) — Cinematic Opening:** Warm `#F8F6F1` ivory backdrop with soft champagne-gold radial light sweep.
- **Scene 02 (1.2s–2.6s) — 3D Brand Reveal:** Official `ANUGRAH` geometric emblem/monogram in metallic champagne gold with subtle studio rotation.
- **Scene 03 (2.6s–3.8s) — Typography Reveal:** Playfair Display reveal of `ANUGRAH ACCOUNTING` followed by Cormorant Garamond tagline: *"Clarity in Numbers. Confidence in Business."*
- **Scene 04 (3.8s–4.8s) — Real Asset Progress:** Hairline gold progress bar driven by actual font/asset/3D readiness (never faked).
- **Scene 05 (4.8s–5.5s) — Cinematic Transition:** Smooth light-sweep wipe revealing the 3D Hero section.
- **Controls:** Accessible **Skip Intro** button, shortened transition for returning visitors (`sessionStorage`), and instant skip under `prefers-reduced-motion`.

## 4. Real Email OTP Authentication Plan (Phase 09)
- **Provider:** Resend or Brevo (with SMTP/Nodemailer fallback), credentials kept strictly server-side.
- **Registration Flow:** Validate with Zod -> Check email uniqueness -> Create `pending` user -> Generate `crypto.randomInt(100000, 999999)` -> Store SHA-256 hash + 5-min expiry in `otp_verifications` -> Send branded HTML email -> Verify OTP (max 5 attempts, 60s resend cooldown) -> Activate user & issue HttpOnly session cookie.
- **Forgot/Reset Password:** Same hashed OTP flow -> Invalidate OTP & prior sessions -> Send password-changed confirmation email.

## 5. Phased Implementation Sequence
- **Phase 01:** Existing Project Audit *(Completed — awaiting approval)*
- **Phase 02:** TypeScript + Prisma Schema & Backend Architecture Setup
- **Phase 03:** Luxury Light Design System (Tailwind tokens, Playfair Display / Cormorant Garamond / Inter)
- **Phase 04–06:** Cinematic Preloader, 3D Hero (R3F), GSAP & Framer Motion System
- **Phase 07:** Complete Public Pages (Home, About, 8 SEO Service Pages, Contact, FAQ, Legal)
- **Phase 08–09:** PostgreSQL + Prisma APIs & Real Email OTP Authentication
- **Phase 10–13:** Client Dashboard, Private Document Management, Admin Dashboard (RBAC, Recharts, CMS, Audit Logs), Consultation Booking & WhatsApp
- **Phase 14–17:** Security Hardening, Vitest/Supertest/Playwright QA, Swagger Docs & Production Deployment (Vercel + Render/Railway + Managed PostgreSQL)
