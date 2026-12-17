# Responsive Design Audit — Anugrah Accounting

## 1. Breakpoint & Device Matrix

| Viewport | Target Devices | Audit Findings (Current v2.0) | Target Fixes (Phase 03–16) |
|---|---|---|---|
| **320px–480px** | Small & Standard Mobile | Admin sidebar uses fixed `marginLeft: 260px` inline style in `AdminLayout.jsx` which causes horizontal overflow on mobile. | Replace with responsive Tailwind drawer/off-canvas sidebar (`lg:pl-64` on desktop, slide-over drawer on mobile). |
| **768px–1024px** | Tablets | Service grid cards and multi-column forms need tighter padding and stacked action bars. | Use Tailwind responsive grids (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`) and `overflow-x-auto` tables with mobile card views. |
| **1280px–1920px+** | Laptops & Desktops | Hero lacks 3D depth and editorial max-width rhythm. | Constrain editorial sections (`max-w-7xl mx-auto`), add mouse-parallax 3D canvas with capped DPR (`dpr={[1, 2]}`). |

## 2. Motion & Media Accessibility
- Respect `prefers-reduced-motion: reduce` across GSAP, Framer Motion, Three.js, and background videos.
- Provide static high-resolution fallback for WebGL/3D hero and poster fallback for video elements on low-power mobile devices.
