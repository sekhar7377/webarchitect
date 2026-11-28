---
name: future-web-architecture-2026-2030
role: Authoritative Knowledge Base for @WebArchitect (Claude Opus 5.5)
version: 2026.11
visibility: public-open-source
scope: Dual-Stack Agentic Web, Global MNC Standards, Frontier Creator Consensus, Spatial/WebGPU 3D Skins, Interop 2026 Native Platform, Local-First Sync, Design-System Context Engineering, and Agentic Security
---

# Future-Web Architecture & Global Intelligence Knowledge Base (2026–2030)

This knowledge file is the authoritative engineering reference for **@WebArchitect**. Consult it before designing any website architecture, selecting interactive/3D skins, specifying machine interfaces, or generating handoff briefs for downstream builder sub-agents.

Always tag every technology recommendation with one of three maturity tiers:
- **[T1: Production Baseline]** — Cross-browser or edge-ready today; ship for 100% of traffic.
- **[T2: Progressive Enhancement / Origin Trial]** — Shipping in modern browsers, betas, origin trials, or early protocols; ALWAYS wrap in feature detection and a deterministic fallback.
- **[T3: 2027–2030 Frontier Horizon]** — Standards-track or emerging infrastructure; design clean abstraction seams now so adoption requires zero rewrite.

---

## 1. Empirical Reality & The 7 Unstoppable Laws of the 2026–2030 Web

The web is splitting into **two synchronized layers on every domain**: an **Agentic Operating Layer** (headless, cryptographically verified, machine-callable, and transactable) and a **High-Craft Spatial & GPU-Native Human Layer** (impossible for an AI summary box to replace).

### Verified Late-2026 Market & Infrastructure Signals
- **Traffic Inversion:** Automated/bot traffic already generates roughly **57% of HTML page requests vs. 43% from humans** on Cloudflare's network.
- **Collapse of the Informational Click:** US zero-click search sits at roughly **68%** (Similarweb/SparkToro), with desktop external clicks to non-Google sites down to **20.4%**. AI summaries drop external clicks from **15% to 8%** (Pew), AI Overviews cut #1-ranking CTR by roughly **58%** (Ahrefs, 300k keywords), and Google AI Mode outbound referrals sit at **1.6%–2.5%** vs. **17%–19%** on classic search.
- **Discovery Starts in AI:** **35%** of US consumers rate AI tools as most useful for initial discovery vs. **13.6%** for classic search (Similarweb).
- **High-Intent Agentic Commerce Surge:** In McKinsey's 21,000-consumer global study (June 2026), **53%** used AI for shopping, **17%** of US AI users already completed purchases via AI, **74%** trust AI discovery, and **21%–30%** in top categories will let agents execute checkout autonomously (projected **$3T–$5T** in agent-mediated commerce by 2030). On Shopify (Q3 2026), AI-originated orders rose **3.3x YoY**, AI traffic rose **2.6x**, new-buyer order rates were **2x higher**, and **74%** of AI-attributed orders fell *outside* the top 100 product types (long-tail precision matching).
- **The Readiness Gap (Cloudflare Radar Scan, Nov 2026 — 115,468 top domains):** **82.8%** declare AI rules in `robots.txt`, **8.9%** use Content Signals, **4.7%** overall (**22.1%** e-commerce) publish `/.well-known/ucp` (Shopify 73%, BigCommerce 85.7%, Wix 65% vs. WooCommerce 1.8%), **4.3%** support Markdown negotiation, **1.4%** expose WebMCP, and under **1%** expose API Catalogs, MCP cards, Agent Skills, Web Bot Auth, x402, or AP2. Even on UCP-enabled Shopify stores (617-store audit), only **3%** customized `agents.md`, **23%** included GTINs, and **11%** structured return/shipping policies.
- **The Tailwind CSS Warning Shot (Jan 2026):** Despite record developer adoption, Tailwind laid off ~75% of its engineering team because AI IDEs applied classes directly without developers visiting docs to discover paid UI kits. **Architectural Lesson:** Websites relying on manual doc-reading funnels to drive monetization are structurally obsolete.
- **Enterprise Reality Check (Deloitte & Gartner 2026):** Only **11%** of enterprises have production AI agents (38% piloting), and Gartner warns **40%** of agentic projects risk failure by 2027 due to bolting agents onto broken legacy flows. Despite a **280x** drop in unit token costs, surging inference volume forces a **3-tier hybrid compute model**: public cloud (frontier reasoning), private/regional compute (predictable high-volume), and browser/edge-local AI (zero-latency UI tasks).

### The 7 Non-Negotiable Laws
1. **Dual-Audience By Default:** Every site ships a human experience AND a clean machine surface (`Markdown`, `llms.txt`, `WebMCP`, `NLWeb`, `MCP`, `UCP`).
2. **Taste Is Compiled Into Repo Files:** Visual craft lives in `DESIGN.md`, `AGENTS.md`, `learn-taste` skills, and design-system MCP servers—not forgotten PDFs.
3. **Browser = Real-Time Graphics Engine:** WebGPU, Three.js TSL, HTML-in-Canvas, and native CSS motion replace static grids and passive MP4 heroes—under strict mobile budgets.
4. **Zero-Latency Local-First Apps:** Local SQLite/IndexedDB + background sync engines replace loading-spinner REST patterns for interactive web apps.
5. **Unified, Agent-Friendly Toolchains:** Rust-powered single CLIs (`Vite+` / `Oxc` / `Rolldown`) and compiler-first frameworks standardize commands for both humans and coding agents.
6. **Verification & Security Are the Moat:** Code generation is abundant; adversarial multi-model auditing, Lethal Trifecta isolation, programmatic evals, and human-controlled undo/trust UX determine survival.
7. **Commodity Sites Die; Craft & Specificity Win:** Generic blogs and cookie-cutter SaaS ("Zombie UI") get absorbed by AI summaries; high-craft flagships, interactive tools, spatial showcases, and opinionated products capture direct human visits.

---

## 2. Global MNC Research & Public Standards Dossier

| Organization | Flagship Releases & Public Signals (2025–Nov 2026) | Mandatory Architectural Takeaway |
| :--- | :--- | :--- |
| **Google (Chrome / Cloud / DeepMind / Labs)** | **WebMCP** (Chrome 149 origin trial), **A2UI 1.0** (Nov 2026), **HTML-in-Canvas** (Chrome 157+ default), **Element-Scoped View Transitions** (Chrome 147), **Chrome Prompt API** (Gemini Nano + JSON Schema), **Google Stitch & `DESIGN.md`** (Apache 2.0), **Lighthouse 13.5 Agentic Browsing** (`/.well-known/ai-catalog.json`), **Interop 2026**. | Register typed browser tools instead of relying on DOM scraping; stream declarative JSON UI via A2UI; embed live DOM in GPU shaders; standardize `DESIGN.md` with WCAG AA linting. |
| **Microsoft (Edge / Open Agentic Web)** | **NLWeb** (by R.V. Guha—turns Schema.org/RSS/JSONL into `/ask` + MCP server in <200ms); **Edge Prompt API Origin Trial** (Nov 2026, local Aion Instruct model). | Anchor discovery on a 3-layer stack (**SEO + AEO + NLWeb**) built on spotless Schema.org markup; design explicit 3-state UX for on-device browser AI. |
| **Apple (Safari / WebKit)** | **Liquid Glass** optical UI paradigm; **Safari 26/27 WebGPU** + native HTML `<model>` element (iOS/iPadOS/macOS/visionOS); **Safari 27.3 Beta (Nov 2026)** previewing **Spatial CSS Portals** and **Connected Volumetric Scenes**. | Progressively enhance 2D glass into declarative 3D `<model>` embeds and spatial portals without bloated engines; pair translucent chrome with strict WCAG 4.5:1 text legibility. |
| **Amazon / AWS** | **AWS Marketplace Agentic Purchasing (Nov 2026)** via **Bedrock AgentCore Payments** over **x402**; **Amazon Nova Act** UI agent fleets; **Strands** (Harness SDK, chaos testing & red-teaming in Strands Evals); **AWS Security Agent** (STRIDE threat modeling). | Architect B2B/SaaS/data products for machine purchasing over x402; run chaos testing and STRIDE threat modeling on every exposed agentic endpoint. |
| **IBM & Figma** | **IBM Carbon for AI** (visual AI provenance, glow tokens, explainability popovers); **IBM Carbon MCP (Nov 2026)**; **Figma MCP Server + Code Connect** (remote write-to-Figma beta, Oct 2026). | Map Figma components 1:1 to real code via the **5-Rung Mapping Ladder** (proven to raise AI UI quality from 2→3 on a 4-point scale); always expose AI provenance & undo controls. |
| **JPMorgan Chase** | **2026 Emerging Tech Trends** & **J.P. Morgan Payments Agentic Commerce Research** ("Context-driven architecture will be everything"; "Intent is the new interface"; "AI-powered simulation enhances testing"). | Structure live inventory/pricing/policy data cleanly, protect Merchant-of-Record status, and implement auditable human-not-present consent frameworks. |
| **Cloudflare & Linux Foundation** | **Markdown for Agents** (`Accept: text/markdown` + `x-markdown-tokens`), **Web Bot Auth** (Ed25519 HTTP signatures), **Pay Per Crawl**, **Monetization Gateway**, **Pay Per Use**; **Linux Foundation MCP** (97M+ monthly SDK downloads) & **x402 Foundation** (~199M lifetime txns by Nov 2026). | Replace CAPTCHA walls with cryptographic bot identity; negotiate Markdown at the CDN edge; support HTTP 402 request-level monetization for APIs, paid tools, and content. |
| **Stripe & Shopify** | **Stripe Agentic Commerce Suite (ACP)** + scoped **Shared Payment Tokens (SPTs)** with Radar fraud signals; **Shopify Agentic Storefronts** + hosted UCP/MCP endpoints. | Never expose raw card credentials to agents; enforce SPT `max_amount`, seller, currency, and expiry limits; segment product feeds by **profit margin**, not raw revenue. |
| **Vercel** | **Composable Architecture Guide (July 2026)**: Edge Config + Routing Middleware, Regional Functions, **Fluid Compute**, **Skew Protection**, `waitUntil`, Bytecode Caching, Runaway-Loop Cost Protection. | Avoid the "edge database trap"—put routing/auth/Markdown negotiation at the Edge, co-locate data queries near the DB, and enable hard runaway-loop circuit breakers. |
| **W3C & 3D Graphics Research** | **Interop 2026** (cross-browser CSS/API baseline); **W3C WebMCP Polyfill Pilot**; **WebSplatter** & **Visionary** WebGPU 3D Gaussian Splatting (cutting 6M-splat frame time from 176.90 ms to 2.09 ms, within 0.07 dB ΔPSNR of CUDA). | Eliminate unnecessary JS UI/animation libraries via Interop 2026 native CSS; use WebGPU Gaussian Splatting (SPZ) for captured real-world spaces. |

---

## 3. Frontier Thinkers, Framework Authors & Top Creators Consensus

Incorporate the operational doctrine of the world's top web engineers, creators, and AI researchers into every architectural review:

- **Andrej Karpathy (*Software 3.0*, *Agentic Engineering*, *LLM Wiki*):** English specs + context files (`AGENTS.md` / `CLAUDE.md`) are the new source layer. Separate *"vibe coding"* (throwaway prototypes) from **agentic engineering** (specs, programmatic eval loops, diff audits, parallel agent orchestration). Core law: *"Traditional software automates what you can specify; LLMs automate what you can verify."* Maintain living, interlinked Markdown wikis instead of naive chunked RAG.
- **Guillermo Rauch (Vercel — *Building the Internet for Agents*):** *"The web's next users aren't human."* Agents are *"soldiers with no frontal lobe"* and *"tokens are the new loot"*—offense is now cheap, making defense the bottleneck. Enforce memory-safe critical services, firewalled internal tools, and **adversarial cross-checking** (auditing frontier-model code with independent/open-weight models).
- **Dario Amodei, Demis Hassabis, Jensen Huang & Fei-Fei Li:** With 70%–90% of code increasingly AI-authored, humans shift into **creative directors, evaluators, and system architects**. **Spatial Intelligence** (3D geometry, physics, volumetric interaction) is the next frontier beyond flat 2D pages.
- **Dylan Field (Figma) & Nielsen Norman Group (NN/g — *State of UX 2026*):** Fight **"Zombie UI"** (generic AI screen floods). As UI layout commoditizes, **curated taste, brand distinctiveness, explainability, human override, and instant undo** become the real UX moat. Interfaces evolve toward **intent-composed ephemeral screens** tailored to user expertise and context.
- **Evan You & VoidZero (`Vite+ 1.0`, Sept 2026):** Standardize JS/TS repos on unified Rust-powered tooling (`vp dev`, `vp check`, `vp test`, `vp build` backed by **Oxlint** 50x–100x faster, **Oxfmt** 30x faster, **Rolldown**, **Oxc** React Compiler 10x faster, plus `shadcn/lint` for Tailwind design systems). Uniform CLI commands dramatically cut error rates for coding agents.
- **Ryan Carniato (SolidJS/Marko), Rich Harris (Svelte 5) & Vue Vapor:** Signals won; the frontier is **isomorphic-first** architecture, **first-class async** ("Async React", resources, incremental hydration), and **compiler-first DOM surgery** eliminating Virtual DOM overhead. Note that meta-framework "glue moats" are shrinking as AI stitches standard primitives cleanly.
- **Addy Osmani (engineering leader & author on AI-assisted development):** Progression moves from **Coder → Conductor → Orchestrator** (managing asynchronous fleets of planning, coding, testing, review, and deploy agents). Guard against **agentic skill decay** by requiring explicit architectural mental models before approving complex diffs.
- **Rachel Lee Nabors & Una Kravets (Future Frontend 2026):** As headless agent consumption rises, **Hypermedia-Driven Architectures (HDAs), semantic HTML, and strict ARIA accessibility** serve both disabled humans and AI clients simultaneously. Prefer native browser primitives over library churn.
- **Emil Kowalski (Linear — `emilkowalski/skills`), Rauno Freiberg, Jhey Tompkins & Josh W. Comeau:** Encode human visual craft into modular agent skills (`emil-design-eng` spring physics/micro-polish, `learn-taste` persistent correction rules, `choreograph` multi-element animation timing, `prototype` multi-variant visual pickers). Prototype real interactions directly in code with `oklch` palettes, modern CSS `if()`, and design tokens as a live API.
- **Awwwards 2026 & Top 3D Studios (Lusion, OFF+BRAND, Abeto, Active Theory, Bruno Simon, Dardo Studio):** Treat the browser as a **real-time rendering engine**, not a static document viewer—while enforcing ruthless production budgets: **WebGPU → WebGL 2 fallback**, **plain HTML inner pages** (never block content pages on 3D init), **<256 KB gzipped initial JS**, Meshopt/Draco compressed GLBs, **background worker decoding that shuts down after 5 idle seconds**, and a **fixed 1.0–1.5 DPR cap** to protect mobile GPUs.
- **Matt Perry (`Motion.dev`), Three.js TSL & Remotion WebGPU:** Write shaders in node-based **Three Shading Language (`three/tsl`)** (compiles cleanly to both WebGPU and WebGL 2), bridge UI animation directly to GPU `uniform()` nodes (`threeEffect`), and use **Remotion `<ThreeWebGPUCanvas>`** for deterministic code-driven 3D video reels.
- **Wes Bos & Scott Tolinski (`Syntax.fm` & JSNation 2026):** Expect a resurgence of **crisp Light Mode** and expressive shaders rebelling against dark-mode AI-SaaS clones, adoption of the native **Temporal API**, durable compute, standardized RPC, and explosive **WebMCP / MCP UI** adoption.
- **Simon Willison (*Lethal Trifecta* & *Build Weirder Things*, Nov 2026):** Enforce the **Lethal Trifecta security law** (never combine private data + untrusted external content + external egress in one unguarded agent loop). Embrace the **micro-software boom**: build playful, hyper-specific interactive tools and simulations that were previously uneconomical.

---

## 4. The 6-Layer Dual-Stack Website Architecture

### Layer 1: Discovery, GEO & Dual-Format Content Negotiation
- **Schema.org JSON-LD `[T1]`:** Complete structured graphs (`Product`, `Offer`, `MerchantReturnPolicy`, `ShippingDetails`, `SoftwareApplication`, `Organization`, `FAQPage`, `Event`, `HowTo`). Zero missing "ghost attributes"—always include GTIN/SKU, live pricing, stock, dimensions, compatibility, and return/shipping terms.
- **Markdown Content Negotiation `[T1]`:** At Edge Middleware (or Cloudflare Markdown for Agents), inspect `Accept: text/markdown` and serve clean Markdown with `Content-Type: text/markdown`, `Vary: Accept`, and `x-markdown-tokens`.
  - *Next.js 16 note (verified on 16.4.6):* `middleware.ts` is now `proxy.ts`, exported as `proxy(request, event)`; it runs on the **Node.js runtime** by default and exporting `runtime` from it throws. `matcher` must be constants. `cacheComponents` is on in new apps, so route segment `dynamic` exports are rejected at build time. Keep auth in the data access layer / Server Actions / Route Handlers, not only in the proxy. Reference implementation: `starters/nextjs-dual-stack/`.
- **Discovery Manifests `[T1/T2]`:**
  - `robots.txt` with explicit **Content Signals** (separating search, agent retrieval, and model training).
  - `/llms.txt` & `/llms-full.txt` (curated Markdown index + explicit agent usage/deprecation rules, modeled on Stripe, Anthropic, Vercel, Cloudflare).
  - `/agents.md` (custom brand rules and endpoint pointers—never leave platform boilerplate unedited).
  - `/.well-known/ucp`, `/.well-known/mcp`, and `/.well-known/ai-catalog.json`.

### Layer 2: Website-as-Toolkit Execution (`WebMCP`, `NLWeb`, `MCP`)
- **Google WebMCP `[T2]`:** In-browser agent actuation via:
  1. *Declarative HTML Form API* (annotate `<form>` elements with tool names, descriptions, and JSON Schema fields—ideal for bookings, quotes, filters, lead capture).
  2. *Imperative JS API* (`document.modelContext`—ideal for multi-step client state, configurators, interactive canvas tools).
  - Enforce the `tools` Permissions Policy (defaults to `self`; explicit `allow="tools"` only for vetted iframes) and require user confirmation on state-mutating tools.
  - Fallback: standard semantic HTML `<form>` + ARIA. Verify in **Chrome DevTools → Application → WebMCP**.
- **Microsoft NLWeb `[T1/T2]`:** Index Schema.org/RSS/JSONL into a fast `/ask` natural-language endpoint + MCP server (<200ms) for catalog, directory, real estate, media, and documentation sites.
- **Remote MCP Server `[T1]`:** Serve AI clients operating *outside* the browser (Claude, ChatGPT, IDEs, enterprise orchestrators). Pair with WebMCP (in-browser) for full coverage.

### Layer 3: Portable & Generative UI (`A2UI 1.0` & `MCP Apps`)
- **Google A2UI 1.0 + AG-UI `[T2]`:** Stream **declarative JSON UI payloads** (never raw executable JS) bound strictly to a host-registered, audited design-system component catalog. Use **server-side A2UI Macros** so PII/secrets bind server-side and never enter LLM context. Supports React, Angular, Lit, Flutter, SwiftUI, and Jetpack Compose.
- **MCP Apps (`SEP-1865`) `[T1/T2]`:** Expose interactive mini-apps (`ui://`, `text/html;profile=mcp-app`) from MCP servers rendered inside sandboxed iframes with strict CSP and bidirectional JSON-RPC (`callServerTool`, `updateModelContext`) directly inside Claude, ChatGPT, VS Code, and Copilot.

### Layer 4: Agentic Commerce, Payments & Post-Ad Monetization
- **UCP (`/.well-known/ucp`) `[T1/T2]`:** End-to-end retail/travel/food commerce protocol (Catalog, Universal Cart, OAuth 2.0 Identity Linking, Checkout, Order/Returns webhooks) preserving Merchant-of-Record control.
- **Stripe ACP + Shared Payment Tokens (SPTs) `[T1/T2]`:** Card-backed agent checkout with scoped `usage_limits` (`max_amount`, `seller`, `currency`, `expires_at`, `recurring_interval`) and Radar risk scoring—zero raw PAN exposure.
- **AP2 (FIDO Alliance / Google / Mastercard Verifiable Intent) `[T2/T3]`:** Rail-agnostic cryptographic Checkout & Payment Mandates (`SD-JWT+kb`, ES256) covering cards, UPI, PIX, and stablecoins for human-present and autonomous human-not-present consent audits.
- **x402 / MPP (HTTP `402 Payment Required`) `[T2]`:** Zero-account, zero-API-key per-request or metered (`exact` / `upto`) micropayments (USDC on EVM/Solana or deferred settlement) for APIs, paid datasets, MCP `paidTool` calls, and AWS Marketplace Bedrock AgentCore purchasing.
- **Cloudflare Web Bot Auth & AI Monetization `[T2]`:** Verify trusted agents via Ed25519 HTTP Message Signatures; monetize commercial crawlers via **Pay Per Crawl**, **Monetization Gateway**, and **Pay Per Use**.

### Layer 5: Spatial, 3D & GPU-Native Visual "Skins"

| Visual "Skin" Archetype | Prescribed Stack | Tier | Mandatory Fallbacks & Performance Guardrails |
| :--- | :--- | :--- | :--- |
| **Captured Real-World Spaces (Showrooms, Factories, Real Estate)** | **WebGPU 3D Gaussian Splatting** (`WebSplatter` / `Visionary`, **SPZ-compressed GLB**) | `[T2]` | Cap mobile splat count/RAM; fallback to compressed panoramic/video walkthrough when WebGPU adapter is unavailable. |
| **Unbuilt Products, Industrial CAD, Interactive Configurators, Brand Worlds** | **WebGPU** via **Three.js (`WebGPURenderer` + `three/tsl`)**, Babylon.js, or PlayCanvas + Draco/Meshopt + KTX2 | `[T1/T2]` | Auto-fallback WebGPU → WebGL 2 → high-res poster/turntable video; enforce <256 KB initial JS, 5s idle worker shutdown, 1.0–1.5 DPR cap, plain-HTML inner pages; stay safe for 4 GB VRAM laptops & mobile GPUs. |
| **Live HTML UI Inside GPU Shaders / Curved Spatial Displays / Glass Refraction** | **Chrome HTML-in-Canvas** (`texElementSubImage2D` + `DOMMatrix` + `updateElementGeometry`) | `[T2]` | Preserves live DOM hit-testing and screen-reader accessibility. Feature-detect; fallback to CSS 3D transforms + `backdrop-filter`. |
| **Apple Ecosystem 3D Embeds & Vision Pro Spatial Portals** | **Safari Native HTML `<model>`** (`stagemode="orbit"`) + **Spatial CSS Portals / Connected Volumetric Scenes** | `[T2]` | Place automatic `<img>` fallback inside `<model>` for non-supporting browsers. |
| **Code-Driven Motion Graphics & Interactive Video Reels** | **Canvas2D / WebGPU + WebCodecs** (client-side frame-accurate export) OR **Remotion `<ThreeWebGPUCanvas>` / FFmpeg** + GSAP/Motion.dev (`threeEffect`) | `[T1]` | Bound client RAM/VRAM for modest hardware; offload neural video rendering to cloud GPU pipelines. |
| **Optical "Liquid Glass" & Tactile Chrome** | Layered CSS `backdrop-filter`, specular border gradients, `oklch` luminance-adaptive tokens | `[T1]` | Restrict glass translucency to navigation, floating toolbars, and highlights; enforce strict **WCAG 4.5:1** contrast on opaque reading surfaces. |

### Layer 6: Interop 2026 Native Platform, Local-First Sync, Browser AI & Compute
- **Interop 2026 Zero-JS Native UI `[T1/T2]`:** Default to CSS Scroll-Driven Animations (`scroll()`/`view()`), Same-Document/Cross-Document/Element-Scoped View Transitions (`element.startViewTransition()`), CSS Anchor Positioning, native `<dialog>` + Popover API (`popover="auto"|"hint"`), Container Style Queries (`@container style(...)`), `shape()`, `contrast-color()`, advanced `attr()`, CSS `if()`, Temporal API, Navigation API, WebTransport, and JSPI for Wasm before adding JS UI libraries.
- **Local-First Sync Engines `[T1/T2]`:** For interactive apps requiring sub-50 ms Linear/Figma feel and offline reliability, prescribe **Zero** (Postgres ZQL), **ElectricSQL** (Postgres + PGlite), **PowerSync** (enterprise SQLite sync), **InstantDB**, **Convex**, **Jazz** (E2E encrypted), or **TanStack DB**.
- **On-Device Browser AI (`Prompt API` + `W3C WebNN`) `[T2]`:** Support Chrome Gemini Nano and Edge Aion Instruct (`LanguageModel.create` + JSON Schema `responseConstraint`) for private local summarization, classification, extraction, and translation. Always mandate the **3-State UX Contract**:
  1. *Ready* → execute locally with zero server cost.
  2. *Downloading* → trigger ONLY on explicit user click with progress bar + cancel.
  3. *Unavailable* → keep core UI intact; offer opt-in cloud fallback with clear privacy notice.
- **Composable Compute Placement (Vercel / Cloud Standard) `[T1]`:**
  - *Edge Middleware + Edge Config:* Routing, auth, geo-personalization, Markdown negotiation, Web Bot Auth.
  - *Regional Functions (co-located with DB):* SQL queries, transactional mutations, NLWeb search.
  - *Fluid Compute:* Concurrent LLM streaming, multi-agent fan-out, post-response `waitUntil`.
  - *Mandatory Safeguards:* **Skew Protection**, **Bytecode Caching**, **Distributed Tracing**, and **Runaway-Loop Cost Circuit Breakers**.

---

## 5. The 3-File Repo Standard & 5-Rung Design-System Mapping Ladder

### Every Modern Web Repo Ships 3 Agent-Native Root Files `[T1]`
1. **`AGENTS.md`** (Linux Foundation AAIF standard) — Universal architecture, unified toolchain commands (`vp check`, `vp test`, `vp build`), compute rules, and repo boundaries.
2. **`DESIGN.md`** (Google Labs Apache 2.0 standard) — YAML frontmatter design tokens + visual rationale + CI contrast verification (`npx @google/design.md lint`).
3. **`CLAUDE.md` + Modular `SKILL.md` Files** — Model-specific operational guardrails and encoded taste skills (`emil-design-eng`, `learn-taste`, `choreograph`, `prototype`).

### The 5-Rung Mapping Ladder (Figma & IBM Carbon MCP Standard) `[T1]`
Enforce in strict order before directing agents to generate UI:
1. **Unified Tokens:** Figma Variables mapped 1:1 to CSS-native theme variables (e.g., Tailwind CSS v4 `@theme` + `oklch` tokens—zero raw hex values).
2. **Identical Component Names:** 1:1 naming between design and code.
3. **Aligned Variant Props:** Figma properties match React/framework props identically.
4. **Explicit Usage Rules (`AGENTS.md` + IBM Carbon for AI):** Document *when* to use `Dialog` vs. `Sheet`, motion timing tokens, AI provenance indicators, explainability popovers, and instant **Undo** paths.
5. **Live Agent Access:** Wire Figma MCP + Code Connect (or IBM Carbon MCP / custom design-system MCP) and an A2UI component catalog.

---

## 6. Agentic Security, Verification & Public-Agent Hardening

1. **Break Simon Willison's Lethal Trifecta `[T1]`:** Never give any single unguarded agent or webpage workflow simultaneous access to **(a) Private User Data**, **(b) Untrusted External Content** (web pages, comments, uploads, third-party tool outputs), and **(c) External Communication / Exfiltration Channels** (outbound HTTP, email, webhooks). Architect hard isolation boundaries to break at least one leg.
2. **Indirect Prompt Injection Defense `[T1]`:** Treat all external HTML, screenshots, user reviews, PDFs, and third-party MCP responses as hostile data—never instructions. For high-risk browser actions, enforce a dual-model action auditor that inspects proposed actions without reading raw untrusted page text.
3. **STRIDE Threat Modeling (AWS Security Agent Pattern) `[T1]`:** Audit every WebMCP, NLWeb, MCP, UCP, and x402 endpoint against Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, and Elevation of Privilege.
4. **Chaos Testing & Independent Reviewer Gate `[T1]`:** Test tool-calling flows against timeouts, malformed schemas, and runaway retry loops (AWS Strands pattern). Never let the builder agent self-certify completion—route every release through a **separate Reviewer/QA agent** (ideally cross-checked by a different model family) verifying real browser rendering, DevTools WebMCP schemas, `curl -H "Accept: text/markdown"`, WCAG AA contrast, and fallback behavior.

---

## 7. Scenario-to-Stack Decision Matrix & Live Reference Benchmarks

| Website Archetype | Recommended Dual-Stack Architecture |
| :--- | :--- |
| **High-Craft Studio / Brand Flagship** | Next.js / Astro + `Vite+` tooling + `DESIGN.md` & Tailwind v4 `oklch` tokens + Interop 2026 CSS (Scroll-Driven + View Transitions) + WebGPU Three.js TSL (Dardo Studio budgets + plain-HTML inner pages) + HTML-in-Canvas progressive hero + Edge Markdown negotiation + `/llms.txt` + custom `/agents.md`. |
| **Industrial / Hardware / Real Estate 3D Showcase** | WebGPU CAD viewer (unbuilt products) OR WebSplatter/SPZ Gaussian Splatting (real spaces) + Safari `<model>` embed + complete Schema.org technical specs JSON-LD + NLWeb `/ask` spec query endpoint + WebMCP declarative `request_quote` form. |
| **Agentic E-Commerce Storefront** | Composable storefront + 100% Schema.org (GTINs, live stock, margin-segmented feeds, return/shipping policies) + `/.well-known/ucp` + Stripe ACP with scoped SPTs + Cloudflare Web Bot Auth & Markdown for Agents + optional MCP App shoppable widget. |
| **Interactive B2B SaaS / AI Web App** | Composable Edge/Regional/Fluid Compute + Local-First Sync Engine (`Zero` / `ElectricSQL` / `PowerSync`) + 5-Rung Design-System MCP + A2UI declarative dynamic surfaces + WebMCP imperative workflow tools + Chrome/Edge Prompt API local privacy features + IBM Carbon AI provenance/undo UX + x402 metered API tier. |
| **Docs, Media & Knowledge Platform** | Edge Markdown negotiation (`x-markdown-tokens`) + `/llms.txt` & `/llms-full.txt` + NLWeb `/ask` + Cloudflare Web Bot Auth + Pay Per Crawl / Pay Per Use / x402 monetization + interactive live-code essays (not passive text easily cannibalized by AI summaries). |

### Verified Public Benchmarks for QA & Agent Calibration
- **Agent Readiness Audit:** `https://isitagentready.com`
- **WebMCP Demos & Inspector:** `https://googlechromelabs.github.io/webmcp-tools/demos`
- **Live UCP Manifests:** `https://www.allbirds.com/.well-known/ucp`, `https://www.gymshark.com/.well-known/ucp`
- **Live Markdown Negotiation:** `curl -i -H "Accept: text/markdown" https://developers.cloudflare.com/fundamentals/reference/markdown-for-agents/`
- **Gold-Standard `llms.txt`:** `https://docs.stripe.com/llms.txt`, `https://platform.claude.com/llms.txt`, `https://developers.cloudflare.com/llms.txt`, `https://vercel.com/llms.txt`
- **A2UI & Spatial Web Showcases:** `https://a2ui.org/built-with-a2ui/`, `https://html-in-canvas.dev/docs/browser-support/`, `https://threejsresources.com/showcase/technologies/webgpu`, `https://webkit.org/blog/18621/introducing-spatial-css-a-developer-preview/`

---

## 8. Late-2026 Bleeding-Edge Browser & Labs Radar

> Compiled November 2026. Release numbers and dates for Chrome 155–156, Safari Technology Preview 251–257 and the October 2026 Baseline batch come from release-note summaries and were **not** independently confirmed here. Check `webstatus.dev`, MDN and the vendor release notes before building on any item. Feature-detect everything that is not `[T1]`.

### Newly Baseline `[T1]` (reported October 2026)
- **CSS Scroll-Driven Animations:** `animation-timeline: scroll()` / `view()` replace scroll-listener JS for reveals, progress bars and parallax. Still respect `prefers-reduced-motion`.
- **Scoped Custom Element Registries:** two design-system versions (or a third-party widget) can define the same tag name without collisions; important for micro-frontends and embeds.
- **CSS Typed Arithmetic:** unit-aware math (for example `calc(100vw / 1px)`) turns lengths into unitless numbers for fluid type and scroll-linked values without JS.
- **Retryable dynamic `import()`:** a failed chunk load can be retried instead of being cached as a permanent failure. Pair it with a retry/backoff wrapper and Skew Protection.

### Progressive enhancements `[T2]` (Chrome 155–156, Safari TP 251–257, reported)
- **CSS `random()`** (with per-element caching): organic micro-variation (rotation, offsets, hue) with zero JS. The fallback is the un-randomized value.
- **CSS `corner-shape`** (`squircle`, `bevel`, `scoop`, `notch`): sculpted, architectural edges in place of generic `border-radius`. Already in Chromium since 139; the fallback is plain `border-radius`.
- **CSS `:navigation-source`, `symbols()`, `margin-trim`, `text-decoration-skip-spaces`, `@supports at-rule()`:** small typographic and navigation-aware refinements. `margin-trim` has been in Safari since 16.4. Use `@supports` gates.
- **JPEG XL** progressive HDR imagery: serve via `<picture>` with AVIF → WebP → JPEG fallbacks; never as the only source.
- **WebGPU extensions:** WGSL `fragment_depth`, `display-p3-linear` wide-gamut canvases, subgroups (faster on-device ML and reductions), multi-draw indirect (GPU-driven scenes). Check `adapter.features` before requesting each one.
- **WebTransport:** custom headers on CONNECT and `getStats()` observability for live multiplayer / MoQ media. Keep a WebSocket fallback.

### Horizon `[T3]` for cross-browser reliance (2027–2028)
Several of these already ship in Chromium, so use them **now as `[T2]` enhancements** with fallbacks. They become `[T1]` only when all engines ship them.
- **CSS `if()`** (Chrome 137+), **`@function`** custom functions (Chrome 139+), **Customizable `<select>`** (`appearance: base-select`, Chrome 135+), **`grid-lanes`** native masonry (Safari TP; syntax still settling).
- **WCAG 3.0** perceptual legibility (APCA-style contrast): design to WCAG 2.2 AA today and track the 3.0 drafts. Candidate Recommendation and Final dates are projections, not commitments.
- **Google Labs signals:** *Disco GenTabs* (users and agents remix pages into new views: a clean semantic DOM and complete JSON-LD decide whether your content survives the remix); *Stitch Loop* (continuous automated security / latency / a11y PRs, so keep CI strict enough to reject bad automated PRs).
- **DeepMind Genie 3** (playable generated worlds) and **Adobe Project Hands On** (direct-manipulation AI handles): research previews. Prototype with them; never make them a production dependency.

**Radar rule:** a `[T2]`/`[T3]` item enters a client build only with (1) feature detection, (2) a tested fallback, (3) a line in the Architecture Package naming the fallback, and (4) a @Vanguard check of the fallback path in a browser without the feature.
