// recommend_stack data: archetype -> exact installs, recipes, MCP servers, tiers, preset and banlist.
import { BANLIST } from "./cinematography.mjs";

const CORE_MCP = ["playwright (--isolated)", "chrome-devtools (--isolated --no-usage-statistics)", "context7"];
const TIERS = {
  high: "WebGPU (three/webgpu WebGPURenderer) + full TSL shaders/compute; DPR <= 1.5",
  mid: "WebGL 2 backend (forceWebGL: true) with reduced geometry and particle counts; DPR <= 1.25",
  low: "prefers-reduced-motion, Save-Data or no WebGL 2: static SVG/CSS poster, no render loop, three.js never downloaded",
};

const ARCHETYPES = {
  flagship: {
    preset: "luxury-obsidian",
    npm: "npm i three lenis gsap zod@^4.6.6 && npm i -D @types/three",
    recipes: ["tsl-monolith-hero", "soft-body-pebble-hero", "scroll-camera-rail", "next16-markdown-proxy", "webmcp-form-inspector"],
    mcp: [...CORE_MCP, "shaders-mcp (free account): claude mcp add --transport http shaders-mcp https://shaders.com/mcp"],
    must_ship: ["live Signature GPU hero", "scroll-driven spatial narrative", "3-tier device scaling", "Markdown + JSON-LD agent layer"],
  },
  "industrial-3d": {
    preset: "industrial-cad",
    npm: "npm i three gsap zod@^4.6.6 && npm i -D @types/three @gltf-transform/cli",
    recipes: ["scroll-camera-rail", "tsl-monolith-hero", "next16-markdown-proxy"],
    mcp: [...CORE_MCP, "blender: claude mcp add blender -e BLENDER_MCP_DISABLE_TELEMETRY=true -- uvx blender-mcp"],
    must_ship: ["interactive 3D product (explode / measure)", "specs in semantic HTML + Product JSON-LD", "3-tier device scaling", "GLB <= 4 MB (Meshopt + KTX2)"],
  },
  ecommerce: {
    preset: "editorial-light",
    npm: "npm i zod@^4.6.6 three && npm i -D @types/three",
    recipes: ["next16-markdown-proxy", "webmcp-form-inspector", "tsl-monolith-hero"],
    mcp: [...CORE_MCP],
    must_ship: ["complete Product/Offer/MerchantReturnPolicy JSON-LD", "Markdown negotiation", "human-confirmed WebMCP cart/checkout tools", "one live product mechanic on the PDP hero"],
    commerce_rules: ["agents may fill carts; a person always confirms orders", "never put payment or personal data in URLs or logs"],
  },
  saas: {
    preset: "spatial-glass",
    npm: "npm i three zod@^4.6.6 && npm i -D @types/three",
    recipes: ["tsl-compute-flowfield", "prompt-api-3state", "next16-markdown-proxy", "webmcp-form-inspector"],
    mcp: [...CORE_MCP],
    must_ship: ["interactive product demo or playground above the fold", "on-device AI with the 3-state contract where AI is offered", "Markdown + llms.txt docs index", "3-tier device scaling"],
  },
  portfolio: {
    preset: "editorial-light",
    npm: "npm i three lenis gsap zod@^4.6.6 && npm i -D @types/three",
    recipes: ["soft-body-pebble-hero", "scroll-camera-rail", "tsl-compute-flowfield", "next16-markdown-proxy", "webmcp-form-inspector"],
    mcp: [...CORE_MCP, "shaders-mcp (free account): claude mcp add --transport http shaders-mcp https://shaders.com/mcp"],
    must_ship: ["one signature interaction per case study", "scroll narrative between projects", "CreativeWork JSON-LD", "3-tier device scaling"],
  },
};

const MOOD_TO_PRESET = [
  [/luxur|premium|dark|obsidian|night|noir|gold/i, "luxury-obsidian"],
  [/light|paper|editorial|calm|minimal|magazine|warm/i, "editorial-light"],
  [/industr|cad|engineer|machine|technical|hardware/i, "industrial-cad"],
  [/glass|spatial|ai|future|xr|tech|developer/i, "spatial-glass"],
];

export const ARCHETYPE_IDS = Object.keys(ARCHETYPES);

/** @param {{ archetype: string, mood?: string, commerce?: boolean }} input */
export function recommendStack({ archetype, mood, commerce }) {
  const a = ARCHETYPES[archetype];
  if (!a) throw new Error(`Unknown archetype "${archetype}". Use one of: ${ARCHETYPE_IDS.join(", ")}`);
  const moodPreset = mood ? MOOD_TO_PRESET.find(([re]) => re.test(mood))?.[1] : undefined;
  const recipes = [...a.recipes];
  if (commerce && !recipes.includes("webmcp-form-inspector")) recipes.push("webmcp-form-inspector");
  return {
    archetype,
    preset: moodPreset ?? a.preset,
    npm_install: a.npm,
    recipes,
    get_recipe_calls: recipes.map((id) => ({ tool: "get_recipe", arguments: { id } })),
    mcp_servers: a.mcp,
    device_tiers: TIERS,
    must_ship: a.must_ship,
    ...(commerce || a.commerce_rules ? { commerce_rules: a.commerce_rules ?? ["agents may fill carts; a person always confirms orders", "never put payment or personal data in URLs or logs"] } : {}),
    forbidden: BANLIST,
    next_steps: ["get_cinematography { preset }", "get_recipe for each id", "install npm_install", "lint_architecture before hand-off", "Playwright screenshots at 1440x900 and 390x844"],
  };
}
