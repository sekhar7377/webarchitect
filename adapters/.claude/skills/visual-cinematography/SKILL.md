---
name: visual-cinematography
version: 4.0.0
description: "Exact visual math for studio-grade 3D websites: camera FOV and lens, tone mapping, 3-point lighting ratios, material ranges, 4 named presets (luxury-obsidian, editorial-light, industrial-cad, spatial-glass) and a hard AI-cliché banlist. Load before any 3D, shader or hero work."
---

# Visual Cinematography (v4.0.0)

Hard numbers, not taste. Every value below is also served by the `get_cinematography` MCP tool (source: `lib/cinematography.mjs`). If a design breaks a number, the design must say why.

## 1. Camera optics
- **Never ship FOV 75** (the three.js default). It reads as a wide-angle phone snapshot and distorts edges.
- **Products, monoliths, objects:** vertical FOV **32–42** (≈ 32–45 mm lens). Default **35**.
- **Architectural interiors / walk-throughs only:** FOV **50–55**.
- Frame the hero object at **50–65 %** of frame height; keep the horizon on a third, not dead centre, unless the composition is deliberately symmetric.
- Camera moves are slow and motivated: orbit ≤ 0.15 rad/s idle; scroll scrub `1.1`.
- `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))` always.

## 2. Light, tone and materials
- **Tone mapping:** AgX (preferred) or ACESFilmic. Exposure 0.9–1.1. Never `NoToneMapping` on lit PBR scenes.
- **Canvas integration:** `alpha: true` and `setClearColor(0x000000, 0)` so tone mapping never tints the page background; the page colour comes from CSS tokens.
- **3-point studio light:**
  - **Key:** warm 3200–5600 K, intensity 1.0–1.2, 30–45° off axis.
  - **Fill:** opposite side, cooler, **key:fill = 2:1 (soft) to 4:1 (dramatic)**.
  - **Rim:** behind the subject, 0.6–0.9, for a silhouette edge.
  - **Environment:** dim HDRI at 0.15–0.4 for reflections; never the only light.
- **Materials:** `roughness` **0.12–0.85** (never 0 or 1 on hero surfaces). `metalness` 0 or 1 for real materials; keep painted or plastic surfaces ≤ 0.2. Glass uses transmission + thickness + IOR 1.45–1.5 + a Fresnel rim.

## 3. Presets
Pick exactly one per site. Palette roles are oklch (no raw hex in components).

### luxury-obsidian
- **Camera:** FOV 35 (38 mm). AgX, exposure 0.9–1.0.
- **Lighting:** warm key; key:fill 4:1; rim 0.8.
- **Materials:** roughness 0.12–0.35.
- **Palette:** canvas `oklch(0.14 0.005 80)` · surface `oklch(0.19 0.006 80)` · ink `oklch(0.95 0.01 85)` · muted `oklch(0.70 0.01 85)` · accent `oklch(0.78 0.13 80)`.
- **Type:** Instrument Serif display + Inter + JetBrains Mono.
- **Motion:** `power3.out` 0.9–1.2s, camera `scrub: 1.1`, UI 160–240ms.

### editorial-light
- **Camera:** FOV 40 (42 mm). AgX, exposure 1.0–1.1, on an `alpha: true` canvas over paper.
- **Lighting:** daylight key; key:fill 2:1.
- **Materials:** roughness 0.45–0.85, metalness ≤ 0.2.
- **Palette:** canvas `oklch(0.985 0.004 90)` · surface `oklch(0.96 0.006 90)` · ink `oklch(0.18 0.012 260)` · muted `oklch(0.42 0.014 260)` · accent `oklch(0.56 0.21 255)`.
- **Type:** serif or grotesk display + Inter; measure 60–72ch.
- **Motion:** `power3.out` 0.9–1.1s, UI 160–200ms.

### industrial-cad
- **Camera:** FOV 32 (45 mm), 3/4 view at 30–35° elevation. ACESFilmic.
- **Lighting:** neutral 5000 K key; key:fill 2:1; cool rim.
- **Materials:** roughness 0.3–0.7, machined metals.
- **Palette:** canvas `oklch(0.21 0.01 250)` · surface `oklch(0.27 0.012 250)` · ink `oklch(0.95 0.005 250)` · muted `oklch(0.72 0.01 250)` · accent `oklch(0.80 0.16 75)`.
- **Type:** technical grotesk + JetBrains Mono for every spec (tabular-nums).
- **Motion:** `power2.inOut` 0.8–1.0s, UI 160ms.

### spatial-glass
- **Camera:** FOV 38 (40 mm). AgX, exposure 0.95.
- **Lighting:** cool key; key:fill 3:1; rim 0.9 to outline glass.
- **Materials:** transmission glass, roughness 0.12–0.3, IOR 1.45–1.5.
- **Palette:** canvas `oklch(0.16 0.01 250)` · surface `oklch(0.22 0.012 250 / 0.72)` · ink `oklch(0.96 0.005 250)` · muted `oklch(0.74 0.01 250)` · accent `oklch(0.82 0.10 200)`.
- **Type:** geometric grotesk.
- **Motion:** `power3.out` 1.0–1.2s, UI 200–240ms.

## 4. Motion and rhythm (all presets)
- **Architectural reveals:** `power3.out`, **0.9–1.2s**, stagger 0.06–0.08s.
- **Camera on scroll:** ScrollTrigger `scrub: 1.1`. Lenis on fine pointers only; native scroll on touch.
- **Tactile UI** (hover, press, toggle): **160–240ms** ease-out.
- `prefers-reduced-motion: reduce` removes scrub easing, idle rotation and parallax, and keeps state changes.
- **Grid:** 12 columns, 24px gutters (16px mobile), max width 1120–1200px. Any grid holding code or long text uses `minmax(0, 1fr)` so it can never widen the page.

## 5. Hard AI-cliché banlist
A build containing any of these is rejected by @Vanguard:
1. Neon purple/cyan SaaS gradients.
2. Unmotivated floating blobs or orbs that represent nothing in the product.
3. A generic row of 3 icon cards / bento grid as the main story.
4. Copy buttons absolutely positioned over code (use a two-row code card).
5. A text-only flagship hero: flagships ship a live mechanic (see the `tsl-monolith-hero`, `tsl-compute-flowfield` and `scroll-camera-rail` recipes).
6. Default FOV 75 and default grey `MeshStandardMaterial`.
7. Pure `#000` / `#fff` backgrounds with no tonal depth; raw hex in components.
8. Linear or bounce easing on architectural motion.

## 6. Workflow
1. `recommend_stack` → pick the archetype; it names the preset.
2. `get_cinematography { preset }` → paste the numbers into `DESIGN.md` tokens.
3. `get_recipe { id }` → adapt the real recipe; set FOV, lights and materials from the preset.
4. `lint_architecture` + screenshots at 1440×900 and 390×844 before hand-off.
