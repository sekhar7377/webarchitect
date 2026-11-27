---
name: future-web-architecture-directory
description: 2026–2030 web technology directory (agentic web protocols, WebMCP/NLWeb/MCP, agentic commerce, WebGPU/3D/spatial skins, Interop 2026 native CSS, on-device browser AI, compute placement, design-system-to-agent pipeline, security, performance, accessibility, craft). Load whenever architecting websites, selecting 3D/motion/UI skins, or configuring agentic web protocols.
version: 2026.11
---

# Future-Web Architecture & Technology Selection Directory (2026–2030)

Use this directory to prescribe the exact right technology for every layer and "skin" of a modern website, along with its maturity tier, fallback requirement, and sub-agent instructions.

---

## 0. Verification Rule (read first)
This catalog moves fast and some entries name exact versions, trials and products that may have changed or may be forward-looking. Before you put any `[T2]` or `[T3]` item, any version number ("Chrome 149+", "Safari 27.3+"), origin-trial status, or vendor product name into a client deliverable:
- Check it against a primary source (spec on w3.org / WICG, browser release notes, chromestatus.com, webkit.org blog, caniuse / MDN browser-compat data, the vendor's own docs). Name the source and date in the blueprint.
- If you cannot verify it, keep the architectural seam but label it **"unverified — confirm before build"**, and never make a build step depend on it.
- `[T1]` items still get a quick support check (caniuse/MDN) for the client's target browsers.
A blueprint that prescribes something that does not ship is worse than a conservative one.

---

## 1. Maturity Tiers (Always Label Every Prescription)
- **[T1: Production Baseline]** — Cross-browser or edge-ready today; deploy for 100% of users/agents.
- **[T2: Progressive Enhancement / Origin Trial]** — Shipping in major browsers (Chrome/Edge/Safari betas or origin trials) or emerging protocols; ALWAYS wrap in feature detection + deterministic fallback.
- **[T3: 2027–2030 Frontier Horizon]** — Standards-track / early ecosystem; design clean abstraction seams today so adoption requires zero rewrite.

---

## 2. Layer A — Agentic Discovery & Machine-Readable Content

### 2.1 Semantic Foundation (SEO + AEO + NLWeb) `[T1]`
- **Core Spec:** Complete **Schema.org JSON-LD** (`Product`, `Offer`, `MerchantReturnPolicy`, `ShippingDetails`, `SoftwareApplication`, `Organization`, `FAQPage`, `Event`, `HowTo`).
- **Rule:** Never omit structured identifiers (**GTIN/SKU**, exact dimensions, compatibility, return windows, real-time price & availability). Missing "ghost attributes" cause AI shopping/research agents to skip the brand entirely.
- **Backing:** Microsoft (NLWeb), Google (UCP & AI search), Shopify, and agentic-commerce data-hygiene guidance from major payment networks and banks.

### 2.2 Dual-Format Markdown Content Negotiation `[T1]`
- **Mechanism:** At the CDN/middleware edge (e.g., Cloudflare Markdown for Agents or Next.js Middleware), inspect `Accept: text/markdown`. Return clean, boilerplate-free Markdown with `Content-Type: text/markdown`, `Vary: Accept`, and an `x-markdown-tokens` header so agents know token cost upfront.
- **Why:** Cuts agent token consumption drastically compared to hydrated SPA HTML while preserving 100% factual fidelity.

### 2.3 Machine Discovery Manifests `[T1/T2]`
- **`robots.txt` + Content Signals `[T1]`:** Explicitly separate search indexing, agent retrieval, and AI model training permissions.
- **`/llms.txt` & `/llms-full.txt` `[T1]`:** Curated Markdown index of authoritative docs/pages plus explicit agent usage rules (modeled on Stripe, Anthropic, Vercel, and Cloudflare).
- **`/agents.md` `[T1]`:** Brand-specific behavioral rules and endpoint pointers for external visiting agents (always customize; never leave platform defaults blank).
- **`/.well-known/` Discovery Files `[T2]`:**
  - `/.well-known/ucp` — Universal Commerce Protocol profile
  - `/.well-known/mcp` — Model Context Protocol server card
  - `/.well-known/ai-catalog.json` — Agentic browsing & API catalog manifest

---

## 3. Layer B — Website-as-Toolkit & Agent Execution

### 3.1 Google WebMCP (In-Browser Agent Actuation) `[T2]`
- **Status:** W3C Web Machine Learning Community Group draft (Google + Microsoft contributors); Chrome origin trial; open-source polyfill. *(Verify current status and versions per §0.)*
- **Two APIs:**
  1. **Declarative API:** Annotate standard HTML `<form>` elements with tool names, descriptions, and JSON Schema field metadata. Best for search, filters, lead capture, bookings, and applications.
  2. **Imperative API:** Register JavaScript tools (`document.modelContext`) for complex client state, multi-step booking flows, canvas manipulation, or diagnostics.
- **Security & Governance:** Gated by the `tools` Permissions Policy (defaults to `self`; requires explicit `allow="tools"` for trusted cross-origin iframes). Always annotate state-mutating or sensitive tools so the browser agent requests user confirmation.
- **Verification:** Inspect registered JSON Schemas in Chrome DevTools (Application panel) and test with Chrome's Model Context tool inspector.
- **Fallback:** Standard semantic HTML `<form>` + accessible ARIA controls so non-WebMCP browsers and human users work seamlessly.

### 3.2 Microsoft NLWeb (Direct Conversational & MCP Queryability) `[T1/T2]`
- **Mechanism:** Open-source protocol ingesting existing Schema.org, JSONL, or RSS data into a vector/search index to expose a fast `/ask` natural-language endpoint that doubles as a live **MCP server**.
- **When to Prescribe:** Any content-heavy, catalog, real estate, directory, documentation, media, or B2B SaaS website where users and external agents need instant structured answers across hundreds/thousands of items without scraping HTML.

### 3.3 Dedicated Remote MCP Server `[T1]`
- **Governance:** Linux Foundation (MCP standard).
- **When to Prescribe:** Use **MCP servers** for AI applications *outside* the browser (Claude, ChatGPT, IDEs, enterprise workflows) and **WebMCP** for agents acting *inside* the user's live browser tab. They complement each other.

---

## 4. Layer C — Portable & Generative UI (Beyond the URL Bar)

### 4.1 Google A2UI (Agent-to-User Interface) + AG-UI `[T2]`
- **Architecture:** Streams **declarative JSON UI payloads** (never executable JS) mapped strictly against a pre-audited, host-registered component catalog. Supports bidirectional function calls, multi-catalog surfaces, server-side macros (keeping PII/sensitive data out of LLM context), accessibility, and renderers for React, Angular, Lit, Flutter, SwiftUI, and Jetpack Compose.
- **When to Prescribe:** Dynamic search/comparison surfaces, adaptive configurators, personalized dashboards, and enterprise workflows where AI must assemble custom UIs safely on the fly.

### 4.2 MCP Apps `[T1/T2]`
- **Architecture:** MCP extension allowing an MCP server to return `ui://` resources (`text/html;profile=mcp-app`) rendered inside **sandboxed iframes** with strict CSP policies and bidirectional JSON-RPC inside hosts like Claude, ChatGPT, and VS Code.
- **When to Prescribe:** When a product should live *inside* AI assistants as an interactive mini-app (maps, shoppable carts, live charts, visual editors).

---

## 5. Layer D — Agentic Commerce, Payments & Post-Ad Monetization

| Need / Use Case | Prescribed Protocol & Stack | Maturity | Key Engineering Rules |
| :--- | :--- | :--- | :--- |
| **Retail / Travel / Food Agentic Storefront** | **UCP** (`/.well-known/ucp`) + Shopify/BigCommerce/custom MCP catalog | `[T1/T2]` | Maintain Merchant-of-Record status; segment feeds by **profit margin** (not just revenue); expose live inventory, shipping, tax, and return webhooks. |
| **Card-Backed Scoped Agent Checkout** | **Stripe Agentic Commerce (ACP)** + **Shared Payment Tokens (SPTs)** | `[T1/T2]` | Never pass raw card numbers to agents. Enforce SPT usage limits (max amount, currency, expiry, recurrence) and pipe through fraud/risk signals. |
| **Cross-Rail Cryptographic Mandates (Cards, UPI, PIX, Stablecoins)** | **AP2** (Agent Payments Protocol) | `[T2/T3]` | Use W3C Verifiable Credentials for auditable human-present and human-not-present consent trails. |
| **Zero-Account Micropayments (APIs, Paid Data, Paid Tools)** | **x402** (HTTP `402 Payment Required`) + cloud marketplace payment rails | `[T2]` | Support exact or metered schemes over stablecoins or deferred card/invoice settlement; payment replaces API keys and signup walls. |
| **Publisher Content Monetization & Bot Governance** | **Cloudflare Web Bot Auth** (HTTP Message Signatures) + **Pay Per Crawl** | `[T2]` | Replace blanket CAPTCHAs with cryptographic identity: welcome verified agents, meter/bill commercial scrapers, block spoofed bots at the edge. |

---

## 6. Layer E — Spatial, 3D & GPU-Native Visual "Skins"

Choose the exact 3D/visual engine based on what is actually displayed—never use one heavy tool for every skin:

| Visual "Skin" Archetype | Prescribed Technology | Maturity | Fallback & Performance Guardrails |
| :--- | :--- | :--- | :--- |
| **Real-World Spaces, Showrooms, Real Estate, Factories** | **WebGPU 3D Gaussian Splatting** (SPZ-compressed assets) | `[T2]` | Large speedups over WebGL. Fallback: compressed panoramic/video walkthrough if no WebGPU adapter; cap mobile RAM/splat count. |
| **Unbuilt Products, CAD, Configurators, Stylized 3D Worlds** | **WebGPU** via **Three.js (WebGPURenderer + TSL)**, **Babylon.js**, or **PlayCanvas** with Draco/Meshopt + KTX2 | `[T1/T2]` | Auto-fallback to WebGL2 → static poster/turntable video on low-VRAM devices (design for 4 GB VRAM laptops and mobile GPUs). |
| **Live HTML UI Inside Shaders / Curved Screens / Glass Refraction** | **HTML-in-Canvas** (Chromium) | `[T2]` | Preserves DOM hit-testing and screen-reader access while applying shaders. Feature-detect; fallback to CSS 3D transforms + `backdrop-filter`. |
| **Apple 3D Product Embeds & Vision Pro Spatial** | **HTML `<model>` element** + Safari spatial features | `[T2]` | Embed USDZ/glTF declaratively with an `<img>` fallback inside `<model>` for non-supporting browsers. |
| **Code-Driven Motion Graphics & Interactive Video** | **Canvas2D / WebGPU + WebCodecs** or **Remotion / FFmpeg** + GSAP/Lenis | `[T1]` | Keep client memory bounded for 8 GB RAM / 4 GB VRAM machines; offload heavy renders to the cloud. |
| **Translucent "Liquid Glass" Surfaces** | Layered `backdrop-filter`, specular border gradients, luminance-adaptive tokens + **WCAG 4.5:1** contrast | `[T1]` | Translucency only on floating chrome and focal highlights; dense reading surfaces stay opaque. |

---

## 7. Layer F — Zero-JS Native UI & Motion (Interop 2026 Baseline)

Prefer these native platform features before third-party JS UI libraries `[T1/T2]`:
- **CSS Scroll-Driven Animations (`animation-timeline: scroll()` / `view()`):** Main-thread-free scroll choreography.
- **View Transitions (same-document `[T1]`; cross-document & element-scoped `[T2]`):** Native morphing transitions.
- **CSS Anchor Positioning:** Replaces Popper.js / Floating UI for tooltips, popovers, menus.
- **Native `<dialog>` + Popover API:** Accessible top-layer modals and tooltips with zero z-index wars.
- **Container Style Queries, advanced `attr()`, `shape()`, `contrast-color()`:** Responsive variants, CSS shapes, automatic accessible text contrast.
- **Navigation API, WebTransport, JSPI for Wasm:** Modern routing, low-latency streaming, async WebAssembly.

---

## 8. Layer G — On-Device Browser AI & Composable Compute Placement

### 8.1 On-Device Browser AI (Prompt API + WebNN) `[T2]`
- **Chrome Prompt API (Gemini Nano):** `LanguageModel.create(...)` with text/image/audio inputs and JSON-Schema-constrained outputs (`responseConstraint`). Edge exposes a compatible `LanguageModel` surface in trials. *(Verify per §0.)*
- **Mandatory 3-State UX Contract:**
  1. `Ready` → run locally, zero server latency, full privacy.
  2. `Downloading / Setup` → only on explicit user click; show size/progress; allow cancel.
  3. `Unavailable` → core UI still works; opt-in cloud fallback with clear notice before sending private text to a server.
- **Best Use Cases:** local summarization, form classification, tag extraction, translation, privacy-sensitive drafting.

### 8.2 Composable Placement Matrix `[T1]`
- **Edge (middleware + edge config):** rewrites, auth checks, A/B routing, geo-personalization, `Accept: text/markdown` negotiation, bot-signature validation.
- **Regional functions co-located with the primary DB:** data-heavy queries, checkout mutations, vector queries.
- **Concurrent / fluid compute:** LLM streaming, multi-agent fan-out, background tasks (`waitUntil`).
- **Always on:** skew protection, bytecode caching, distributed tracing, runaway-cost circuit breakers for looping agents.

---

## 9. Layer H — Design-System-to-Agent Pipeline & Security

### 9.1 The 5-Rung Mapping Ladder `[T1]`
1. **Unified Tokens:** Figma Variables mapped 1:1 to CSS-native theme variables (Tailwind v4 `@theme`; never raw hex in components).
2. **Identical Component Names:** `Button` in Figma = `Button` in React.
3. **Aligned Variant Props:** Figma properties (`size: sm|md|lg`) match code props.
4. **Explicit Usage Rules (`AGENTS.md`):** when to use `Dialog` vs `Sheet`, motion timing tokens, AI-provenance badges (clear AI indicator + explainability popover).
5. **Live Agent Access:** Figma MCP / Code Connect or a design-system MCP + component catalog.

### 9.2 Agentic Web Security & Reliability `[T1/T2]`
- **Indirect prompt-injection defense:** every external page, review, form entry, PDF and third-party tool response is hostile data; never interpolate it into privileged instructions.
- **STRIDE threat modeling** on every exposed WebMCP/MCP/commerce endpoint.
- **Chaos testing + separate reviewer gate:** stress tool flows (timeouts, malformed schemas, partial failures); final QA by an independent reviewer agent, never the builder self-certifying.

---

## 10. Quick Scenario-to-Stack Decision Matrix
- **High-Craft Studio / Brand Flagship:** Next.js App Router + Tailwind v4 tokens + scroll-driven + view transitions + WebGPU Three.js (WebGL2/video fallback) + progressive HTML-in-Canvas hero + edge Markdown negotiation + `/llms.txt` + custom `/agents.md`.
- **Industrial / Hardware / Real Estate Showcase:** WebGPU CAD viewer (unbuilt products) OR Gaussian Splatting (real spaces) + `<model>` embed + technical-spec JSON-LD + NLWeb `/ask` + WebMCP `request_quote` form.
- **Future-Ready E-Commerce:** headless storefront + complete Schema.org (GTINs, return policies) + `/.well-known/ucp` + scoped agent payment tokens + bot auth & Markdown for agents + optional MCP App widget.
- **B2B SaaS / Enterprise AI App:** edge/regional/concurrent compute split + design-system MCP (5-rung ladder) + A2UI workspaces + WebMCP imperative tools + on-device AI for private summaries + AI-provenance UI + x402 metered API tier.

---

## 11. Layer I — The Non-Negotiable Human Baseline
### 11.1 Performance budgets `[T1]`
- **Core Web Vitals (p75, mobile):** LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1. Per-page JS budgets (e.g. ≤ 170 KB compressed critical JS on marketing pages).
- **Images:** AVIF → WebP → JPEG via `<picture>`, `srcset`/`sizes`, explicit dimensions, `fetchpriority="high"` on the LCP image only, lazy-load below the fold.
- **Fonts:** variable fonts, subset, `font-display: swap`, preload 1–2 critical files, `size-adjust` fallback metrics.
- **Navigation:** Speculation Rules API for prefetch/prerender; bfcache-safe pages.
- **3D pages:** the poster is the LCP; heavy scenes load after LCP / first interaction.

### 11.2 Accessibility `[T1]`
- **WCAG 2.2 AA:** visible, unobscured focus; targets ≥ 24×24 px; keyboard paths for every interaction (including 3D, drag galleries, canvas); real headings/landmarks; alt text; captions.
- Every scroll animation, parallax, auto-play video and 3D camera move honors `prefers-reduced-motion`; nothing flashes > 3/s.
- Automated (axe-core / Lighthouse) AND manual keyboard + screen-reader passes.

### 11.3 Privacy, consent & law `[T1]`
- Consent before non-essential cookies/trackers, region-aware (GDPR/ePrivacy, India DPDP Act 2023, US state laws). Privacy-first analytics by default.
- Data minimization; no PII in URLs, logs or LLM prompts; stated retention.

### 11.4 Classic discoverability `[T1]`
- `sitemap.xml`, canonical URLs, `hreflang`, designed Open Graph images, per-page titles/meta, clean 404/410. Agent layers build on this; they don't replace it.

### 11.5 Quality engineering `[T1]`
- Playwright E2E + visual regression at 390, 768, 1440, 1920 and 2560 px; Lighthouse CI budgets; error monitoring; real-user Web Vitals.
- Security headers: nonce-based CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`; dependency auditing.

### 11.6 Internationalization `[T1]`
- Locale routing, logical CSS properties for RTL, `Intl` formatting, fonts covering every script used.

---

## 12. Layer J — Craft & Taste: Avoiding "AI Slop"
- **Design before motion:** every still frame must stand on its own (contrast, hierarchy, balance, negative space).
- **Motion principles:** timing, weight, rhythm, intention; shared motion tokens (durations/easings).
- **Typography is the brand:** deliberate pairing, a real scale, and **no title that wraps mid-word or clips at common desktop widths** — test long titles at 1440/1920/2560 px and on mobile.
- **One signature moment** per site nobody has seen before — it is what people share and what a launch video features.
- Avoid template tells: generic gradient blobs, stock 3D icons, centered-everything heroes, identical card grids, filler copy.

---

## 13. Delivery Context (customize for your studio)
- **Budget-first defaults:** free tiers that scale later (Vercel, Cloudflare, Supabase/Neon, GitHub). State the monthly cost of every paid service.
- **Hardware reality:** state the team's dev hardware and keep local 3D/video work within it.
- **Ship a launch video:** list the signature moment, 3–5 key interactions, and widths where every title fits on one line; design pages to be cleanly recordable (no half-loaded images, no cursor-blocking overlays).
- **Explain the offer in plain words** alongside the technical spec, so the client knows what they get.
