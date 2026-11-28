// Single source of page facts. Counts match the repository on main (v4.0.0):
// agents/ (4), skills/ (6), commands/ (4), hooks/scripts (2), .mcp.json (3 servers), starters/ (1),
// server.mjs (9 tools, 1 prompt, 7 resources), recipes/ (6).
export const VERSION = "4.0.0";
export const REPO = "https://github.com/sekhar7377/webarchitect";
export const counts = { agents: 4, skills: 6, commands: 4, hooks: 2, mcpServers: 3, starters: 1, mcpTools: 9, mcpPrompts: 1, mcpResources: 7 };
export const commands = ["/setup-toolchain", "/architect-site", "/audit-site", "/pitch-flagship"];

export const stages = [
  { n: "01", title: "Verdict & dual-stack map", body: "Site archetype, why humans visit vs. what agents automate, and a layer-by-layer stack table." },
  { n: "02", title: "Skin prescription", body: "Typography, motion, WebGPU, Gaussian splats or native CSS, each matched to its job, with 3-tier fallbacks and budgets." },
  { n: "03", title: "Agentic interface", body: "llms.txt, agents.md, Markdown negotiation, WebMCP tools, NLWeb and MCP surfaces." },
  { n: "04", title: "Design-system spec", body: "Tokens, component names and AGENTS.md rules, so coding agents build on-brand UI instead of random rectangles." },
  { n: "05 · 5.5", title: "Builder briefs & install manifest", body: "Copy-paste prompts for @Forge and @Kinetic, plus the exact npm installs and MCP servers. Flagships must ship a live GPU hero." },
  { n: "06", title: "QA & red-team contract", body: "@Vanguard's gates, starting with Gate 0: a flagship that ships as a static brochure is BLOCKED." },
];

export const squad = [
  { role: "PLANS", name: "@WebArchitect", body: "Brief → 6-section package, install manifest and builder briefs." },
  { role: "BUILDS", name: "@Forge", body: "Frontend, agent layer and commerce on Next.js 16." },
  { role: "BUILDS", name: "@Kinetic", body: "WebGPU + TSL 3D, shaders, scroll narratives, with 3-tier fallbacks." },
  { role: "VERIFIES", name: "@Vanguard", body: "Independent audit with its own screenshots and traces. APPROVED or BLOCKED." },
];

export type TierTag = "T1" | "T2" | "T3";
export type Archetype = {
  id: string; name: string; pitch: string;
  human: string[]; agent: string[];
  badges: { label: string; tier: TierTag }[];
  npm: string; mcp: string;
  budget: { label: string; value: string }[];
  fallback: string[];
  prompt: string;
};

export const archetypes: Archetype[] = [
  {
    id: "luxury", name: "Luxury 3D Flagship", pitch: "The product is the demo: a live GPU object that the visitor turns, opens and explores.",
    human: ["WebGPU + TSL signature hero", "Lenis + GSAP scroll narrative (desktop smooth, native touch)", "Editorial serif type, View Transitions"],
    agent: ["Product + Offer JSON-LD, no ghost attributes", "llms.txt, agents.md, Markdown via proxy.ts", "WebMCP book_appointment (person confirms)"],
    badges: [{ label: "Scroll-driven CSS", tier: "T1" }, { label: "View Transitions", tier: "T1" }, { label: "WebGPU + TSL hero", tier: "T2" }, { label: "WebMCP tools", tier: "T2" }, { label: "Spatial CSS portals", tier: "T3" }],
    npm: "npm i three lenis gsap shaders",
    mcp: "claude mcp add --transport http shaders-mcp https://shaders.com/mcp",
    budget: [{ label: "VRAM", value: "≤ 512 MB high · ≤ 256 MB mid" }, { label: "DPR", value: "≤ 1.5" }, { label: "Initial JS", value: "≤ 180 KB gz (3D lazy)" }, { label: "LCP", value: "≤ 2.0 s (poster first)" }],
    fallback: ["WebGPU + TSL", "WebGL 2, reduced", "AVIF poster + CSS"],
    prompt: "/architect-site Luxury 3D flagship for a watch brand: a live WebGPU product hero the visitor can turn and open, a scroll-driven story of the movement, appointment booking as a human-confirmed WebMCP tool, 3-tier device scaling.",
  },
  {
    id: "cad", name: "Industrial CAD Showcase", pitch: "Buyers explode, measure and compare a machine in the browser; specs stay in plain HTML.",
    human: ["Exploded-view configurator (Three.js)", "Spec tables in semantic HTML", "Measured annotations, keyboard reachable"],
    agent: ["Product JSON-LD with additionalProperty specs", "agents.md lists CAD/STEP downloads", "MCP search_parts endpoint"],
    badges: [{ label: "Meshopt + KTX2 assets", tier: "T1" }, { label: "Semantic spec tables", tier: "T1" }, { label: "WebGPU compute LOD", tier: "T2" }, { label: "WebXR inspection", tier: "T3" }],
    npm: "npm i three gsap && npm i -D @gltf-transform/cli",
    mcp: "claude mcp add blender -e BLENDER_MCP_DISABLE_TELEMETRY=true -- uvx blender-mcp",
    budget: [{ label: "GLB", value: "≤ 4 MB (Meshopt + KTX2)" }, { label: "Triangles", value: "≤ 300k high · ≤ 80k mid" }, { label: "DPR", value: "≤ 1.5" }, { label: "INP", value: "≤ 200 ms" }],
    fallback: ["WebGPU full model", "WebGL 2 LOD1", "Turntable MP4 + spec table"],
    prompt: "/architect-site Industrial CAD showcase for a CNC machine maker: exploded-view 3D configurator, specs in semantic HTML and JSON-LD, parts search over MCP, must run on a mid-range Android phone.",
  },
  {
    id: "commerce", name: "Agentic Commerce Store", pitch: "Shoppers and their AI assistants buy from the same catalog; a person always confirms the order.",
    human: ["Fast catalog with View Transitions", "Cart and checkout in plain HTML forms", "Instant search in <search>"],
    agent: ["Product, Offer, MerchantReturnPolicy JSON-LD", "/api/mcp/search (zod + rate limit)", "WebMCP add_to_cart, toolautosubmit=false"],
    badges: [{ label: "Complete JSON-LD", tier: "T1" }, { label: "Markdown negotiation", tier: "T1" }, { label: "WebMCP cart tools", tier: "T2" }, { label: "x402 micropayments", tier: "T2" }, { label: "Agent payment mandates", tier: "T3" }],
    npm: "npx create-next-app@latest store --ts --tailwind --app && npm i zod",
    mcp: "claude mcp add context7 -- npx -y @upstash/context7-mcp@latest",
    budget: [{ label: "Initial JS", value: "≤ 150 KB gz" }, { label: "LCP", value: "≤ 1.8 s" }, { label: "INP", value: "≤ 200 ms" }, { label: "Orders", value: "human-confirmed only" }],
    fallback: ["WebMCP tool", "HTML form", "Email order link"],
    prompt: "/architect-site Agentic commerce store for an organic tea brand with 40 products, starting from starters/nextjs-dual-stack: complete JSON-LD, MCP catalog search, cart tools an agent can fill but a person must confirm.",
  },
  {
    id: "localai", name: "Local-First AI SaaS", pitch: "The AI runs on the visitor's device first, with a clear consent step before anything leaves it.",
    human: ["Offline-first app shell (Service Worker)", "3-state AI UX: ready · downloading · unavailable", "Progress and cancel for model downloads"],
    agent: ["MCP server for the product API", "llms.txt docs index", "OpenAPI + JSON-LD SoftwareApplication"],
    badges: [{ label: "Service Worker cache", tier: "T1" }, { label: "Transformers.js on WebGPU", tier: "T2" }, { label: "Prompt API (Gemini Nano)", tier: "T2" }, { label: "WebNN", tier: "T3" }],
    npm: "npm i @huggingface/transformers zod",
    mcp: "claude mcp add chrome-devtools -- npx -y chrome-devtools-mcp@latest --isolated --no-usage-statistics",
    budget: [{ label: "Model", value: "≤ 120 MB, Cache API" }, { label: "VRAM", value: "≤ 1 GB" }, { label: "First load", value: "app usable before model" }, { label: "Data", value: "on-device by default" }],
    fallback: ["Prompt API", "Transformers.js WebGPU", "WASM", "Server (with consent)"],
    prompt: "/architect-site Local-first AI note-taking SaaS: on-device summarization with Transformers.js on WebGPU, offline-first sync, a clear consent step before any server call, MCP server for the API.",
  },
];

export const installTabs = [
  {
    id: "plugin", label: "Claude Code plugin",
    blocks: [
      { label: "Claude Code · step 1", code: "/plugin marketplace add sekhar7377/webarchitect" },
      { label: "Claude Code · step 2", code: "/plugin install web-architect@webarchitect-marketplace" },
    ],
    note: `Adds ${counts.agents} agents, ${counts.commands} slash commands (${commands.join(", ")}), ${counts.skills} skills, ${counts.hooks} guardrail hooks (block writes to secret files, lint DESIGN.md) and ${counts.mcpServers} MCP servers you approve first: Playwright and Chrome DevTools (throwaway browser profiles) and Context7 (current docs). Start with /setup-toolchain and your brief.`,
  },
  {
    id: "init", label: "Project files",
    blocks: [{ label: "Terminal · project root", code: "npx -y github:sekhar7377/webarchitect init" }],
    note: "Adds AGENTS.md, an Antigravity rule, a Cursor rule, Claude Code subagents, skills and slash commands, and the shared .webarchitect/ folder (all 4 agents, the knowledge base, the toolchain registry and templates). It never overwrites existing files.",
  },
  {
    id: "mcp", label: "MCP server",
    blocks: [{ label: "JSON · mcpServers", code: `{\n  "mcpServers": {\n    "webarchitect": {\n      "command": "npx",\n      "args": ["-y", "github:sekhar7377/webarchitect"]\n    }\n  }\n}` }],
    note: `Antigravity: Agent panel → … → MCP Servers → Manage → View raw config. Cursor: .cursor/mcp.json. Exposes ${counts.mcpTools} tools (webarchitect, webarchitect_squad, webarchitect_knowledge, webarchitect_directory, webarchitect_toolchain, recommend_stack, get_recipe, get_cinematography, lint_architecture), ${counts.mcpPrompts} prompt and ${counts.mcpResources} resources.`,
  },
  {
    id: "cli", label: "CLI one-liners",
    blocks: [
      { label: "Claude Code", code: "claude mcp add webarchitect -- npx -y github:sekhar7377/webarchitect" },
      { label: "Codex", code: "codex mcp add webarchitect -- npx -y github:sekhar7377/webarchitect" },
    ],
    note: "Both register the same zero-dependency MCP server. No API key: it runs on your own model.",
  },
];
