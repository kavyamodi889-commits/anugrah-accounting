# UI/UX & Responsive Design Audit

## 1. Current Visual & UX Assessment
- **Theme:** Current CSS (`main.css` & `admin.css`) uses a conventional Bootstrap 5 layout with dark-blue/teal gradients (`#1a2980` -> `#26d0ce`) and bright orange accents.
- **Typography:** Default Bootstrap sans-serif; lacks editorial hierarchy.
- **Landing Experience:** Static hero card with a Font Awesome icon; no 3D visual or branded preloader.
- **Accessibility & Form Issues Observed (Chrome DevTools):**
  - Missing `<label for="...">` associations and `id`/`name` attributes on several form controls.
  - Missing `autocomplete` attributes (e.g., `current-password`, `email`) on auth forms.

## 2. Target Luxury Light Design System (Phase 03)
- **Palette:**
  - Primary Ivory: `#F8F6F1` | Warm Beige: `#F0ECE5` | Pure White: `#FFFFFF` | Champagne: `#E9E1D5`
  - Muted Gold Accent: `#C6A66B` | Deep Charcoal Text: `#29252D` | Secondary Text: `#77717A`
  - Soft Sage: `#879783` | Lavender Accent: `#B9A6D8` | Hairline Border: `#E8E3DA`
- **Typography:**
  - Headings: **Playfair Display** | Editorial accents: **Cormorant Garamond** | Body/UI: **Inter**
- **Responsive Standards:**
  - Mobile-first Tailwind CSS breakpoints (`320px`, `375px`, `768px`, `1024px`, `1440px+`).
  - Zero horizontal overflow, touch-friendly 44px+ targets, mobile drawer navigation, and reduced-motion (`prefers-reduced-motion`) fallbacks for Three.js/GSAP/video.
