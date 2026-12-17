# Starloom Reference Analysis (`https://starloom-in.netlify.app/`)

## 1. Inspected Architectural Patterns
Direct inspection of Starloom's live HTML and CSS bundle (`starloom-in.netlify.app` & `/resources/ui-skills`) revealed:

1. **Navigation & Header (`site-header`)**:
   - Sticky translucent material bar (`backdrop-filter: blur(12px)`) with compact height, left brand mark, clean pill-shaped nav links (`rounded-full px-3.5 py-1.5`), and zero visual clutter.
2. **Typography & Spacing**:
   - Tight negative letter-spacing on display headings (`tracking-[-0.03em]`), crisp secondary/tertiary ink hierarchy, and generous breathing room (`p-7 md:p-10`) inside cards.
3. **Surface & Card Craft**:
   - `ring-1 ring-inset` hairline borders instead of heavy drop shadows; `rounded-3xl` outer geometry paired with subtle numbered/category pill tags.
4. **Authentication & OTP UI (`otp-twofold`)**:
   - Clean split authentication layout, interactive 6-digit individual OTP input slots with animated lock/verification state, clear countdown/resend feedback, and Apple-style confirmation checkmarks.
5. **FAQ Accordion (`<details>` / `+` to `×` rotate)**:
   - Minimalist hairline-divided rows where a `+` icon rotates `45deg` smoothly (`ease-apple`, `300ms`) on open, respecting `motion-reduce`.

## 2. How Anugrah Accounting Adapts These Ideas (Original Implementation)
- Adopt Starloom's **split-screen auth & 6-slot animated OTP lock** pattern for our real Prisma + Resend/Brevo/SMTP email OTP flow.
- Adopt its **translucent material header**, **tight display tracking**, and **`+` rotating FAQ rows**.
- Replace Starloom's monochrome ice-blue theme with Anugrah's **Contemporary Heritage Burgundy (`#542B38`) & Warm Ivory (`#F6F2EA`)** identity.
