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
5. A text-only flagship hero: flagships ship a live mechanic (see the `tsl-monolith-hero`, `soft-body-pebble-hero`, `tsl-compute-flowfield` and `scroll-camera-rail` recipes).
6. Default FOV 75 and default grey `MeshStandardMaterial`.
7. Pure `#000` / `#fff` backgrounds with no tonal depth; raw hex in components.
8. Linear or bounce easing on architectural motion.

## 6. Workflow
1. `recommend_stack` → pick the archetype; it names the preset.
2. `get_cinematography { preset }` → paste the numbers into `DESIGN.md` tokens.
3. `get_recipe { id }` → adapt the real recipe; set FOV, lights and materials from the preset.
4. `lint_architecture` + screenshots at 1440×900 and 390×844 before hand-off.

## 7. Signature motion craft (how award-level heroes actually move)
Learned from rebuilding a Red Dot "Agency of the Year" hero frame by frame. Recipe: `soft-body-pebble-hero`.

### 7.1 Study the reference before writing code
1. Cut the reference into contact sheets: `ffmpeg -ss <start> -t <secs> -i ref.mp4 -vf "fps=4,crop=W:H:X:Y,scale=200:-1,tile=8x3" -frames:v 1 sheet.jpg`. Use 2 fps for the overall story, 7.5-10 fps for pops and transitions.
2. Write the motion down as rules before coding: what starts it, the timings in seconds, where it overshoots, what changes while the object is small or hidden, the camera speed. Every rule becomes one function.
3. Separate the object's roles: most references have a slow **body** (breathes, drifts) and fast **accents** (flicker, pop). If everything moves at one speed it reads as a screensaver.

### 7.2 Timing and easing toolkit
- **Spring overshoot:** `easeOutBack(x, s) = 1 + (s+1)(x-1)^3 + s(x-1)^2`. s = 1.4 soft, 2.2 agency, 4 cartoon. Use for pops, bursts and reveals of objects, never for text or layout.
- **Pop cycle** (one living element, u = 0..1 over 3.2-5s): inflate 17% with easeOutBack, sag 55% (`1 - 0.22*smoothstep`), deflate 28%. Stagger with random period and offset per element.
- **Intro burst:** start at about 7% scale, breathe for 0.7s (`1 + 0.15*sin(t*9)`), then burst with easeOutBack(s = 1.9) over 0.45s. The pause before the burst is what makes it feel intentional.
- **Squash and stretch:** derive stretch from growth velocity, not time. Clamp it (-0.12..0.3) and lerp it (0.25 per frame) so it never jitters. Keep volume roughly constant: stretch one axis, thin the others by about 30% of the stretch.
- **Hidden swaps:** change material, colour or content only at the smallest or most hidden moment of a cycle. A visible swap reads as a glitch.
- **Ambient tumble:** whole-object rotation of 0.1-0.25 rad/s at most, with low-amplitude sines on the other axes. Pointer lean is eased (`x += (target - x) * 0.04`), never 1:1.

### 7.3 Soft bodies without physics
- Pass every element's live sphere (centre + radius) to the shader as a `uniform vec4[N]` once per frame.
- In the vertex shader, for each neighbour: contact plane at `L * ri / (ri + rj)`. Push any vertex beyond it back onto the plane with a soft quadratic knee (k = 0.08), bend the normal toward the plane, and darken the crease (AO 0.38 to 1). Flat contact faces and dark seams are what sell "soft and squashed".
- Add a living surface wobble: two moving sine fields with amplitude 0.022 along the normal.
- Inject into `MeshPhysicalMaterial` with `onBeforeCompile` (replace `#include <begin_vertex>` / `#include <color_fragment>`). This keeps the PBR lighting, tone mapping and environment reflections. Never hand-write a lighting model for a hero.

### 7.4 Colour that feels premium
- **One hue per element, never repeated at once.** Keep a `Set` of materials in use; a swapping element picks only from free colours. Palette size must exceed element count (24+ for 26 elements).
- **Liquid petal flow:** domain-warp the surface position 3 times through sines, then mix a deep shade (lightness × 0.55), the true colour, and a light shade (lightness + 0.22) of the SAME hue. Rainbow mixes look cheap; tonal flow looks like silk, petals or lacquer.
- **Finishes carry luxury more than hue:** gloss (clearcoat 1, roughness 0.14), silk (roughness 0.32, sheen 0.6) and velvet (roughness 0.7, sheen 1). Mix all three in one composition.
- **Light:** neutral key light plus a warm sun (#ffd7a8), a blush rim and a weak cool fill. Saturated coloured lights tint every colour and kill uniqueness.
- **Palette source:** ask the client for 3-5 mood images (Pinterest boards work) and sample 24-30 colours from them, named after what they are (gerbera yellow, plum petal). Store them as DESIGN.md tokens.

### 7.5 Faces and people in 3D
- Crop tight to the face (eyes about 40% from the top, face about 80% of the frame) and add a soft elliptical alpha vignette (Gaussian blur ~10% of the size).
- Sample the cheek colour as the pebble base colour, so the face edge disappears into the surface.
- Project from the front (`uv = position.xy * 0.95 + 0.5`) with a mask from `normal.z` (smoothstep 0.45-0.8). No circular windows and no stickers.
- Faces should be a minority (about 25-30%) so they read as discoveries, not a grid of avatars. Use generated or consented photos only.

### 7.6 Verify motion like a film editor
- Fake the clock in Playwright (`addInitScript` overrides `performance.now` and `requestAnimationFrame`), step to exact times (0.5, 1.0, 1.6, 3, 6s) and screenshot each one. Compare against the reference contact sheet at the same times.
- Software renderers are slow: take screenshots with `page.screenshot({ clip: boundingBox })` and a long timeout.
- Ship checklist: DPR ≤ 1.5, loop paused offscreen and in hidden tabs, a still frame for reduced motion, lighter mesh on coarse pointers, everything disposed.
