---
name: project-design-system
version: 1.0.0
standard: google-labs-design-md
color_space: oklch
wcag_target: AA-4.5:1
tokens:
  color:
    bg_canvas: "oklch(0.985 0.004 90)"
    bg_surface: "oklch(0.96 0.006 90)"
    bg_elevated: "oklch(1 0 0)"
    bg_glass: "oklch(0.99 0.004 90 / 0.72)"
    text_primary: "oklch(0.18 0.012 260)"
    text_secondary: "oklch(0.42 0.014 260)"
    border_subtle: "oklch(0.88 0.008 260)"
    accent_brand: "oklch(0.56 0.21 255)"
    accent_brand_hover: "oklch(0.49 0.22 255)"
    ai_provenance: "oklch(0.62 0.18 295)"
    status_success: "oklch(0.58 0.16 152)"
    status_warning: "oklch(0.72 0.16 78)"
    status_danger: "oklch(0.56 0.21 25)"
  typography:
    font_display: "'Instrument Serif', Georgia, serif"
    font_sans: "'Inter', system-ui, -apple-system, sans-serif"
    font_mono: "'JetBrains Mono', ui-monospace, monospace"
    scale_hero: "clamp(2.5rem, 5vw, 4.75rem)"
    scale_h2: "clamp(1.75rem, 3vw, 2.75rem)"
    scale_body: "1rem"
    line_height_body: "1.6"
  spacing:
    unit: "0.25rem"
    section_y: "clamp(4rem, 8vw, 7.5rem)"
    container_max: "80rem"
  radius:
    sm: "0.375rem"
    md: "0.75rem"
    lg: "1.25rem"
    pill: "9999px"
  motion:
    ease_standard: "cubic-bezier(0.22, 1, 0.36, 1)"
    ease_exit: "cubic-bezier(0.4, 0, 1, 1)"
    duration_fast: "160ms"
    duration_base: "280ms"
    duration_slow: "520ms"
---

# Project Design System (`DESIGN.md`)

> Validate before every commit: `npx @google/design.md lint DESIGN.md`

## 1. Brand Thesis & Visual Posture
- **Default Theme:** Crisp, high-legibility Light Mode first (avoid generic dark-mode neon AI-SaaS templates unless brand identity explicitly demands dark mode).
- **Hierarchy:** Editorial contrast between expressive display typography and calm, tightly spaced functional UI.

## 2. Color & Contrast Rules
- Reference semantic tokens exclusively (`var(--color-bg-canvas)`, `var(--color-text-primary)`). Zero raw hex codes in components.
- Every text/background pair MUST meet **WCAG AA (4.5:1 normal text, 3:1 large text and interactive icons)**.

## 3. Optical Surfaces ("Liquid Glass" Discipline)
- Use `bg_glass` + `backdrop-filter: blur(16px)` ONLY on floating navigation bars, compact toolbars, and transient overlays.
- Keep reading surfaces, tables, forms, and documentation strictly opaque (`bg_canvas` / `bg_surface`).

## 4. Typography & Layout Rhythm
- Limit line measure on prose to `62ch–70ch`.
- Use tabular numerals (`font-variant-numeric: tabular-nums`) for pricing, metrics, specs, and live counters.

## 5. Component Mapping Rules (5-Rung Ladder)
- Component names and variant props in code MUST match Figma/design-system names 1:1.
- Use `<dialog>` for blocking decisions requiring confirmation; use Popover / Sheet for secondary contextual tools or inspectors.

## 6. Motion & Spatial Choreography
- Prefer CSS Scroll-Driven Animations and Element-Scoped View Transitions over JS scroll listeners.
- Motion must clarify spatial cause-and-effect—never bounce decoratively.
- Every motion rule must include a `@media (prefers-reduced-motion: reduce)` fallback.

## 7. AI Provenance & Trust Grammar (IBM Carbon for AI Standard)
- Mark every AI-generated summary, suggestion, or dynamically assembled A2UI surface with the `ai_provenance` indicator and a one-click **"Why this?"** explainability popover.
- Every AI-initiated state change must expose an immediate, visible **Undo** action.

## 8. Explicit Do / Don't Guardrails
- **DO:** Use real domain data, crisp structural borders, purposeful negative space, and progressive 3D fallbacks.
- **DON'T:** Generate "Zombie UI" (purple gradient hero blobs, fake glass cards stacked over noisy imagery, unstyled stock avatars, or unlabeled AI outputs).
