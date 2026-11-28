// Single source of truth for the visual-cinematography presets.
// skills/visual-cinematography/SKILL.md states the same numbers; scripts/verify-v4.mjs asserts they match.

export const BANLIST = [
  "Neon purple/cyan SaaS gradients (the default 'AI startup' look)",
  "Unmotivated floating blobs or orbs that represent nothing in the product",
  "Generic row of 3 icon cards / bento grid as the main story",
  "Copy buttons absolutely positioned over code (use a two-row code card)",
  "Text-only flagship hero: a flagship must show a live mechanic",
  "Default three.js FOV 75 and default MeshStandardMaterial grey",
  "Pure #000 / #fff backgrounds with no tonal depth; raw hex in components",
  "Linear or bounce easing on architectural motion",
];

export const CAMERA = {
  product_fov: [32, 42],
  product_lens_mm: [32, 45],
  interior_fov: [50, 55],
  banned_fov: 75,
};

export const PRESETS = {
  "luxury-obsidian": {
    use: "Luxury, watch, fashion, studio flagships: a precious object on deep tonal black.",
    camera: { fov: 35, lens_mm: 38, distance: "object fills 55-65% of frame height", dpr_cap: 1.5 },
    tone_mapping: "AgX (fallback ACESFilmic), exposure 0.9-1.0",
    lighting: { key: "warm 3200-3600K, intensity 1.0", fill: "cool 6500K, 0.25 (key:fill = 4:1)", rim: "neutral, 0.8, behind subject for silhouette", environment: "dim studio HDRI at 0.15-0.25" },
    materials: { roughness: [0.12, 0.35], metalness_max: 1.0, note: "polished metal and glass; never pure-white specular blowout" },
    palette: { canvas: "oklch(0.14 0.005 80)", surface: "oklch(0.19 0.006 80)", ink: "oklch(0.95 0.01 85)", muted: "oklch(0.70 0.01 85)", accent: "oklch(0.78 0.13 80)" },
    type: { display: "Instrument Serif (or a high-contrast didone)", text: "Inter", mono: "JetBrains Mono", scale: "display clamp(46px, 7.6vw, 104px), body 16-19px, ratio 1.333" },
    motion: { architectural: "power3.out 0.9-1.2s", camera: "scrub: 1.1", ui: "160-240ms ease-out", stagger: "0.06-0.08s" },
    grid: "12 columns, 24px gutters desktop / 16px mobile, max 1120-1200px; code grids use minmax(0, 1fr)",
  },
  "editorial-light": {
    use: "Magazines, agencies, portfolios, publishing: calm paper surfaces and typographic hierarchy.",
    camera: { fov: 40, lens_mm: 42, distance: "subject 45-55% of frame height", dpr_cap: 1.5 },
    tone_mapping: "AgX, exposure 1.0-1.1 (alpha: true canvas so the paper colour is untouched)",
    lighting: { key: "soft daylight 5600K, 1.0", fill: "5600K, 0.5 (key:fill = 2:1)", rim: "subtle 0.4", environment: "bright studio HDRI at 0.4" },
    materials: { roughness: [0.45, 0.85], metalness_max: 0.2, note: "paper, ceramic, matte plastics; no chrome" },
    palette: { canvas: "oklch(0.985 0.004 90)", surface: "oklch(0.96 0.006 90)", ink: "oklch(0.18 0.012 260)", muted: "oklch(0.42 0.014 260)", accent: "oklch(0.56 0.21 255)" },
    type: { display: "Instrument Serif or a grotesk display at 600", text: "Inter", mono: "JetBrains Mono", scale: "display clamp(40px, 6vw, 88px), body 17-19px, measure 60-72ch" },
    motion: { architectural: "power3.out 0.9-1.1s", camera: "scrub: 1.1", ui: "160-200ms ease-out", stagger: "0.05s" },
    grid: "asymmetric 12-column editorial grid, generous margins (8-10vw); code grids use minmax(0, 1fr)",
  },
  "industrial-cad": {
    use: "Machinery, hardware, engineering, configurators: precise, measured, technical.",
    camera: { fov: 32, lens_mm: 45, distance: "orthographic-feeling; 3/4 view at 30-35 degrees elevation", dpr_cap: 1.5 },
    tone_mapping: "ACESFilmic, exposure 1.0",
    lighting: { key: "neutral 5000K, 1.2", fill: "5000K, 0.6 (key:fill = 2:1)", rim: "cool 0.6 for edge separation", environment: "neutral studio HDRI at 0.3" },
    materials: { roughness: [0.3, 0.7], metalness_max: 0.9, note: "anodized and machined metals; visible edge bevels; no glossy plastic" },
    palette: { canvas: "oklch(0.21 0.01 250)", surface: "oklch(0.27 0.012 250)", ink: "oklch(0.95 0.005 250)", muted: "oklch(0.72 0.01 250)", accent: "oklch(0.80 0.16 75)" },
    type: { display: "a technical grotesk (Inter Tight / Söhne-class) at 600", text: "Inter", mono: "JetBrains Mono for every number and spec", scale: "display clamp(36px, 5vw, 72px), specs 13-14px tabular-nums" },
    motion: { architectural: "power2.inOut 0.8-1.0s (mechanical)", camera: "scrub: 1.1", ui: "160ms ease-out", stagger: "0.04s" },
    grid: "strict 12-column grid with spec tables; code grids use minmax(0, 1fr)",
  },
  "spatial-glass": {
    use: "AI products, spatial / XR, developer platforms: depth, light and translucency without neon.",
    camera: { fov: 38, lens_mm: 40, distance: "subject 50-60% of frame height", dpr_cap: 1.5 },
    tone_mapping: "AgX, exposure 0.95",
    lighting: { key: "cool-neutral 5600K, 1.0", fill: "warm 4000K, 0.35 (key:fill = 3:1)", rim: "neutral 0.9 to outline glass", environment: "soft gradient HDRI at 0.3 (drives refraction)" },
    materials: { roughness: [0.12, 0.3], metalness_max: 0.3, note: "transmission glass with thickness and IOR 1.45-1.5; Fresnel rims; never flat translucent planes" },
    palette: { canvas: "oklch(0.16 0.01 250)", surface: "oklch(0.22 0.012 250 / 0.72)", ink: "oklch(0.96 0.005 250)", muted: "oklch(0.74 0.01 250)", accent: "oklch(0.82 0.10 200)" },
    type: { display: "a geometric grotesk at 500-600", text: "Inter", mono: "JetBrains Mono", scale: "display clamp(40px, 6.4vw, 92px), body 16-18px" },
    motion: { architectural: "power3.out 1.0-1.2s", camera: "scrub: 1.1", ui: "200-240ms ease-out", stagger: "0.07s" },
    grid: "12 columns, glass panels only on floating UI; code grids use minmax(0, 1fr)",
  },
};
