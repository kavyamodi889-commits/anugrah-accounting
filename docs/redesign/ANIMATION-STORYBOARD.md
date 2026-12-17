# Animation & 3D Motion Storyboard — Anugrah Accounting

## 1. Cinematic 5-Scene Branded Preloader (GSAP)
- **Scene 01 (0.0s–0.9s):** Warm Ivory (`#F6F2EA`) canvas with soft Deep Burgundy (`#542B38`) & Soft Rose (`#D8BFC0`) ambient radial light.
- **Scene 02 (0.9s–2.0s):** Anugrah geometric monogram reveal in crisp burgundy & champagne metallic finish.
- **Scene 03 (2.0s–3.0s):** `ANUGRAH ACCOUNTING` wordmark (`Instrument Serif`) + *"Financial Clarity. Business Confidence."* tagline reveal.
- **Scene 04 (3.0s–3.8s):** Real asset-readiness hairline progress bar (`document.fonts.ready` + DOM load).
- **Scene 05 (3.8s–4.4s):** Smooth upward curtain / light-sweep transition revealing the 3D Hero.
- **Accessibility:** Skip button always visible; returning visitors get 1s fast transition; `prefers-reduced-motion` skips immediately.

## 2. Original 3D Hero Concept (Three.js / R3F / Drei)
- **Concept:** Architectural Financial World — interlocking burgundy (`#542B38`) & soft taupe (`#C7BCAF`) rings, frosted ivory ledger planes, and ascending muted champagne (`#C6AA83`) & sage (`#89947D`) growth columns on a clean `#F6F2EA` studio stage.
- **Motion:** Subtle mouse-parallax + gentle idle float (`Float`) + soft contact shadows + WebGL error boundary fallback.

## 3. Starloom-Inspired Authentication & 6-Digit OTP Motion (Framer Motion)
- **Split-Screen Auth:** Left panel in Deep Burgundy (`#542B38`) / Soft Cream editorial framing; right panel with animated field validation & password strength meter.
- **6-Slot OTP Lock Experience:**
  - Individual 6-digit input boxes with auto-advance, paste-support, and focus ring animation.
  - Animated lock icon that smoothly morphs into a Muted Sage (`#89947D`) verification checkmark upon backend OTP confirmation.
  - Live 60-second resend cooldown ring/timer and shake micro-animation on invalid OTP.
