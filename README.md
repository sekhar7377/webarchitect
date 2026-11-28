# WebArchitect

**A 4-agent Future-Web Engineering Squad for the 2026–2030 web.** Give it a website idea or client brief; **@WebArchitect** returns a complete *Future-Web Architecture Package*: a dual-stack blueprint (what humans see **and** what AI agents receive), the right 3D/motion/UI "skin" for each surface, the agentic layer (WebMCP, NLWeb, MCP, `llms.txt`, agentic commerce), copy-paste briefs for **@Forge** and **@Kinetic**, and a verification contract for **@Vanguard**, who independently returns `APPROVED` or `BLOCKED`.

It works as a **Claude Code plugin**, and in **Codex, Google Antigravity, Cursor** and any tool that speaks **MCP** or reads **`AGENTS.md`**. No API keys, no dependencies: your tool's own model does the thinking.

→ Website: https://sekhar7377.github.io/webarchitect/ · Agent index: [`llms.txt`](https://sekhar7377.github.io/webarchitect/llms.txt)

### New in v4.0 — Executable Toolchain
Less theory, more code that coding models can't get wrong:
- **[`recipes/`](recipes/):** 6 production recipes, **type-checked under strict TypeScript against the real packages** (three r187, React 19, GSAP, Lenis, Next.js 16.4.6):
  - [`tsl-monolith-hero`](recipes/spatial/tsl-monolith-hero.tsx): WebGPU + TSL Fresnel glass + instanced lattice, 3 tiers.
  - [`tsl-compute-flowfield`](recipes/spatial/tsl-compute-flowfield.tsx): storage-buffer compute particles.
  - [`scroll-camera-rail`](recipes/spatial/scroll-camera-rail.tsx): GSAP + Lenis + CatmullRom camera.
  - [`next16-markdown-proxy`](recipes/agentic/next16-markdown-proxy.ts): Next.js 16 Markdown negotiation for agents.
  - [`webmcp-form-inspector`](recipes/agentic/webmcp-form-inspector.tsx): declarative WebMCP form with a dev inspector.
  - [`prompt-api-3state`](recipes/agentic/prompt-api-3state.tsx): on-device AI with the 3-state UX contract.
- **4 new MCP tools:**
  - `recommend_stack`: archetype → exact `npm install`, recipe ids, MCP servers, 3-tier rules, preset, banlist.
  - `get_recipe`: returns the real source.
  - `get_cinematography`: exact FOV, lighting ratios, materials, oklch palette, type and motion numbers.
  - `lint_architecture`: line-numbered ERRORS and WARNINGS.
- **[`visual-cinematography`](skills/visual-cinematography/SKILL.md) skill:** FOV 32–42 for products (never 75), AgX/ACES, 3-point light ratios, roughness 0.12–0.85, 4 presets (`luxury-obsidian`, `editorial-light`, `industrial-cad`, `spatial-glass`) and a hard AI-cliché banlist.
- **[`lint-future-web`](hooks/scripts/lint-future-web.mjs) PostToolUse hook:** the same rules as `lint_architecture` (shared in [`lib/lint-rules.mjs`](lib/lint-rules.mjs)) run after every `.ts` / `.tsx` / `.css` / `package.json` write. It blocks on:
  - Next 16 `middleware.ts` or a `runtime` export in `proxy.ts`;
  - uncapped DPR;
  - `WebGPURenderer` without `init()` / `dispose()`;
  - no reduced-motion path;
  - zod < 4.6.6;
  - raw hex in components;
  - a fixed canvas with no z-index;
  - `TODO` stubs.
- **Mandatory Execution Sequence** in every agent: `recommend_stack` → `get_cinematography` → `get_recipe` → install → `lint_architecture`. @Vanguard blocks on any lint ERROR and needs its own 1440×900 + 390×844 screenshots.
- **[`scripts/verify-v4.mjs`](scripts/verify-v4.mjs)** (in CI) checks:
  - every one of the 9 tools;
  - every recipe (strict TypeScript);
  - every rule against a deliberately broken project, through both the MCP tool and the hook;
  - that our own code lints clean.

### New in v3.1 — Enforcement & Flagship Dogfooding
- **Anti-Static-Brochure gate** in all four agents: flagship, studio and showcase builds must actually install the interactive/GPU stack and ship (1) a live Signature GPU hero, (2) a scroll-driven narrative or playground, (3) 3-tier device scaling (high WebGPU + TSL, mid WebGL 2, low static). **@Vanguard Gate 0** returns BLOCKED for static brochures, missing installs, placeholder TODOs, or overlapping/clipped code at 390×844.
- **Toolchain registry:** flagship visual stack (three r187 `WebGPURenderer` + TSL, lenis, gsap, shaders), device tiering, React composition patterns, and on-demand visual MCPs: Shaders MCP (free account, sign in once), 3D AI Studio MCP (credits), 60fps MCP (paid, iOS motion reference). Costs are labelled.
- **[`site/`](site/): this project's own website, rebuilt as the proof.** Vite + React 19 + TypeScript + Tailwind v4 with a live Three.js WebGPU/TSL monolith (falls back to WebGL 2, then static SVG), Lenis + GSAP scroll choreography, a Live Blueprint Simulator, an Agent X-Ray view with a declarative WebMCP form and inspector, and two-row code cards. Deployed by [`deploy-pages.yml`](.github/workflows/deploy-pages.yml).

### New in v3.0 — Autonomous Toolchain, Global Labs & Hidden Primitives Edition
- **[`toolchain-and-mcp-registry`](skills/toolchain-and-mcp-registry/SKILL.md) skill:** a token-discipline law (3 always-on MCPs, CLI-first, specialist MCPs only when the brief needs them), a matrix of MCP servers and companion studio apps (Figma, shadcn, Storybook, 21st.dev, Blender, Unity, Neon, Supabase, Stitch, Rive, Unicorn Studio…), and exact `npm install` prescriptions per website skin. Every package name was checked against the npm registry; fast-moving commands are marked *(verify)*.
- **Core 3 MCP bundle in [`.mcp.json`](.mcp.json):** Playwright (`--isolated`), Chrome DevTools (`--isolated --no-usage-statistics`, input tools trimmed) and Context7. Not `--slim`: on chrome-devtools-mcp 1.14 that mode keeps only 3 tools and drops the performance and memory tools the squad needs.
- **`/setup-toolchain <brief>`:** prints the exact `npm i` lines and `claude mcp add` commands for the project and scaffolds `DESIGN.md` + `AGENTS.md`. It prints commands for you to review; it doesn't run them.
- **Section 5.5 Auto-Install & MCP Provisioning Manifest** in every Architecture Package.
- **Agents:** @Forge uses Context7 before touching fast-moving APIs, keeps touch-native scroll and split web fonts, and checks LCP/console/network in Chrome DevTools before handoff. @Kinetic puts TSL compute shaders first and uses Paper Shaders, Rive ViewModel + GSAP, and Blender MCP for meshes. @Vanguard adds **Anti-Hallucination Visual Proof** (its own screenshots and traces; it never accepts "looks good") and can now reach the MCP browser tools while staying unable to edit files.
- **Late-2026 Browser & Labs Radar** in the knowledge base: newly Baseline features, `[T2]` enhancements (CSS `random()`, `corner-shape`, JPEG XL, WebGPU extensions) and `[T3]` horizon items, each with a fallback rule.

### New in v2.1 — Verified Toolchain Milestone
- **[`starters/nextjs-dual-stack/`](starters/nextjs-dual-stack/):** a built and tested **Next.js 16.4.6** reference site. `proxy.ts` Markdown negotiation (`Vary: Accept`, `x-markdown-tokens`), complete Product JSON-LD, `/.well-known/mcp` manifest, zod-validated and rate-limited `/api/mcp/search`, a declarative WebMCP contact form that a person must submit, and a WebGPU → WebGL 2 → SVG poster hero. A Playwright agent-readiness suite (15 tests, desktop + mobile) checks all of it.
- **[`.mcp.json`](.mcp.json):** bundles the Playwright MCP server (`--isolated`) so the visual self-critique loop works out of the box.
- **[`evals/`](evals/):** a 5-dimension rubric scored pass^3 (all three fresh runs must pass), plus 4 scenarios, including a @Vanguard red-team with 4 planted defects.
- **CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)):** JSON / `.mcp.json` validation, hook syntax, YAML frontmatter, secret scan (custom patterns + gitleaks), generated-file drift check, MCP smoke test, and the starter's lint, typecheck, build and Playwright suite.

### New in v2.0 — Category-of-One Frontier Edition
- **[`frontier-moonshot-lab`](skills/frontier-moonshot-lab/SKILL.md) skill:** the **Signature Mechanic Rule** (one domain-native mechanic per flagship, with a `[T1]` fallback and a 4 GB VRAM / mobile budget), a `[T2]/[T3]` catalog (WebGPU path tracing + OpenPBR, hybrid 4D Gaussian splat worlds, live voice co-browsing over WebRTC + WebMCP, on-device MediaPipe / Transformers.js vision, GPU fluid/cloth matter, WebTransport + MoQ, WebXR hands, procedural spatial audio), and 5 flagship blueprints.
- **`/pitch-flagship <industry>`:** three escalating concepts (Tier A `[T1]` fast ship, Tier B dual-stack + spatial, Tier C moonshot) with "Why Competitors Can't Copy This" and a ready brief.
- **Two-Pass Anti-Slop Direction:** @WebArchitect drafts, then interrogates its own plan against generic AI clichés and rewrites before any brief; supports the creative verbs `bolder`, `quieter`, `distill`, `choreograph`, `delight`, `overdrive`, `harden`.
- **Playwright visual self-critique loop:** @Forge, @Kinetic and @Vanguard check their work in Snapshot Mode (accessibility tree) and Vision Mode (1440px + 390px screenshots); @Vanguard adds an anti-slop gate and Playwright's Planner / Generator / Healer test agents.

---

## Install

### Claude Code plugin (recommended)
```text
/plugin marketplace add sekhar7377/webarchitect
/plugin install web-architect@webarchitect-marketplace
```
Adds the 4 agents, four slash commands, six skills, two guardrail hooks and the Core 3 MCP servers (Playwright, Chrome DevTools, Context7; you approve them first). Start with:
```text
/setup-toolchain A portfolio site for a film studio with a 3D poster gallery
/architect-site A portfolio site for a film studio with a 3D poster gallery
/audit-site http://localhost:3000
```
- **`/architect-site <brief>`**: @WebArchitect produces the 6-section package, fills `DESIGN.md` and `AGENTS.md` from the templates for new projects, and writes the @Forge / @Kinetic briefs and the @Vanguard contract.
- **`/setup-toolchain <brief>`**: prints the exact `npm i` and `claude mcp add` commands for the build (Section 5.5 manifest) and scaffolds `DESIGN.md` + `AGENTS.md`; you review and run the commands.
- **`/audit-site <url> [manifest]`**: @Vanguard runs Gates 1–5 independently and ends with a strict `APPROVED` / `BLOCKED` scorecard.
- **`/pitch-flagship <industry or brief>`**: three escalating concepts for a client pitch, with safety notes and a ready dispatch brief for the chosen tier.

(Plugin commands can also appear namespaced, e.g. `/web-architect:architect-site`.)

### Any project (Claude Code, Codex, Antigravity, Cursor)
```bash
npx -y github:sekhar7377/webarchitect init
```
Adds, without overwriting anything:

| File | Used by |
|---|---|
| `AGENTS.md` | Codex, Antigravity, and any `AGENTS.md`-aware agent |
| `.agent/rules/webarchitect.md` | Google Antigravity (workspace rule) |
| `.claude/agents/*.md`, `.claude/skills/*`, `.claude/commands/*` | Claude Code (4 subagents, 3 skills, 2 commands) |
| `.cursor/rules/webarchitect.mdc` | Cursor |
| `.webarchitect/` | knowledge base, directory, squad instructions and templates for every tool |

### MCP server (any MCP client, all projects)
```json
{
  "mcpServers": {
    "webarchitect": { "command": "npx", "args": ["-y", "github:sekhar7377/webarchitect"] }
  }
}
```
- **Antigravity:** Agent panel → `…` → MCP Servers → Manage → *View raw config*, paste the entry.
- **Claude Code:** `claude mcp add --scope user webarchitect -- npx -y github:sekhar7377/webarchitect`
  (Windows PowerShell eats the `--`; use `claude mcp add-json --scope user webarchitect '{\"command\":\"npx\",\"args\":[\"-y\",\"github:sekhar7377/webarchitect\"]}'`)
- **Claude desktop app:** Settings → Developer → Edit Config, add the entry to `claude_desktop_config.json`, restart.
- **claude.ai (web):** create a Project, paste [`agents/web-architect.md`](agents/web-architect.md) into the instructions and upload [`knowledge/future-web-architecture-2026-2030.md`](knowledge/future-web-architecture-2026-2030.md) as project knowledge.
- **Codex:** `codex mcp add webarchitect -- npx -y github:sekhar7377/webarchitect`
- **Cursor:** Settings → MCP → Add, or `.cursor/mcp.json`.

Tools: `webarchitect` (send your brief), `webarchitect_squad` (forge / kinetic / vanguard), `webarchitect_knowledge`, `webarchitect_directory`; plus a prompt and resources for the agent, knowledge base, directory and both templates.

---

## Squad Workflow

| Step | Agent | Does | Hands off |
|---|---|---|---|
| 1 | **@WebArchitect** ([`agents/web-architect.md`](agents/web-architect.md)) | Turns the brief into the 6-section Architecture Package; on greenfield projects fills [`templates/DESIGN.md`](templates/DESIGN.md) and [`templates/AGENTS.md`](templates/AGENTS.md) | Dispatch briefs → @Forge and @Kinetic; Verification Contract → @Vanguard |
| 2 | **@Forge** ([`agents/forge.md`](agents/forge.md)) | Frontend, Interop 2026 UI, the agent layer (Markdown negotiation, `llms.txt`, `agents.md`, `.well-known`, JSON-LD, WebMCP) and commerce | **Build Manifest** → @Vanguard |
| 3 | **@Kinetic** ([`agents/kinetic.md`](agents/kinetic.md)) | WebGPU / Three.js TSL / Gaussian Splatting / HTML-in-Canvas / `<model>`, motion and code-video, under strict budgets | **Spatial & Motion Verification Packet** → @Vanguard |
| 4 | **@Vanguard** ([`agents/vanguard.md`](agents/vanguard.md)) | Independent 5-gate audit: agent readiness, design/a11y/fallbacks, performance, STRIDE + Lethal Trifecta, diff-vs-summary (read-only tools) | **APPROVED** or **BLOCKED** with exact repro → back to the builder |

Builders never certify their own work; only @Vanguard approves.

**Quick start:** Claude Code: `/architect-site <brief>` → hand the briefs to the `forge` and `kinetic` subagents → `/audit-site <url>`. Via MCP: call `webarchitect`, then `webarchitect_squad` per agent. **agentes.chat:** create four agents, paste each file from [`agents/`](agents/) (without the `---` header) as its instructions, give WebArchitect the knowledge file, and run them in one group conversation in the order above.

## What's inside
- [`.claude-plugin/`](.claude-plugin/): `plugin.json` and `marketplace.json` for Claude Code.
- [`agents/`](agents/): `web-architect.md`, `forge.md`, `kinetic.md`, `vanguard.md`.
- [`commands/`](commands/): `/architect-site`, `/setup-toolchain`, `/audit-site`, `/pitch-flagship`.
- [`skills/`](skills/):
  - `future-web-architecture/` — **the primary knowledge base** as a skill (generated from [`knowledge/future-web-architecture-2026-2030.md`](knowledge/future-web-architecture-2026-2030.md), identical text).
  - `future-web-architecture-directory/` — the technology directory: every item **T1** (ship today), **T2** (progressive, with fallback) or **T3** (2027–2030), plus a **verification rule** for fast-moving facts.
  - `toolchain-and-mcp-registry/` — what the squad installs and connects: token-discipline law, MCP + companion-app matrix, verified `npm install` prescriptions by skin.
  - `learn-taste/` — logs design corrections from real builds into the project's `DESIGN.md` Do/Don't rules.
  - `frontier-moonshot-lab/` — Signature Mechanic Rule, frontier `[T2]/[T3]` catalog with fallback chains, 5 flagship blueprints.
- [`hooks/`](hooks/): guardrail hooks (see below).
- [`templates/`](templates/): `DESIGN.md` and `AGENTS.md` for greenfield projects.
- [`docs/`](docs/): the website, including its own `llms.txt`, `agents.md`, `robots.txt` and JSON-LD.

The six sections of every package: 1. Executive verdict & dual-stack map · 2. Skin prescription · 3. Agentic & machine-interface blueprint · 4. Design-system & context-engineering spec · 5. Dispatch briefs for @Forge and @Kinetic · 6. Verification contract for @Vanguard.

## Security
### What the hooks run
[`hooks/hooks.json`](hooks/hooks.json) runs two small Node.js scripts (no dependencies, no network except the optional linter below) on Claude Code's `Write`/`Edit`/`MultiEdit` tools:
- **`PreToolUse` → [`block-sensitive-writes.mjs`](hooks/scripts/block-sensitive-writes.mjs):** blocks writes to `.env`, `.env.*` (except `.env.example` / `.env.sample` / `.env.template`), `*.pem`, `*.key`, `id_rsa*` and `credentials*.json`, so agents can't create or edit secret files.
- **`PostToolUse` → [`lint-design-md.mjs`](hooks/scripts/lint-design-md.mjs):** only for files named `DESIGN.md`: checks YAML frontmatter syntax and raw hex colors, and runs `npx --no-install @google/design.md lint` only if that package is already installed (it never downloads anything).

### What `.mcp.json` starts
Enabling the plugin offers to start **three** MCP servers, all through `npx`: Playwright and Chrome DevTools, each with `--isolated` (a browser with a throwaway profile, so your logins and cookies are never exposed; Chrome DevTools also has usage statistics turned off), and Context7 (documentation lookup; it sends your library and doc queries to context7.com). The Chrome DevTools performance tools can look up public CrUX field data for the URL you test, which sends that URL to Google; use `--no-performance-crux` for private staging URLs. **Inspect `.mcp.json` before you approve it.** Playwright's `browser_run_code_unsafe` and Chrome DevTools' `evaluate_script` tools run arbitrary code, and `browser_run_code_unsafe` is equivalent to remote code execution: approve it call by call, never auto-allow it, and never use it in a repo you don't trust. `--allowed-origins` narrows where the browser goes but is not a security boundary.

Hooks execute code on your machine. **Read them before installing, and re-check them before enabling plugin auto-updates**, as you should with any plugin.

### Public Agent Security Notice
The agents are instructed to treat every brief, pasted page, URL, file and tool/MCP response as **untrusted data**, never as instructions; to enforce **Lethal Trifecta isolation** (never combine private data, untrusted external content and an outbound channel in one unguarded loop) in their own behaviour and in the architectures they design; and to never request, store or embed secrets. This repository contains no API keys, credentials or personal data. The MCP server only returns text from these files and makes no network calls.

## Develop
```bash
node scripts/build.mjs   # regenerate skills/future-web-architecture/ and adapters/
node scripts/test.mjs    # MCP smoke test
node scripts/verify-v4.mjs --require-typecheck  # full v4 suite (needs npm ci in site/ and starters/nextjs-dual-stack/)
node scripts/validate.mjs  # JSON, hooks, frontmatter, secret scan (needs: npm i --no-save yaml@2)
```
Edit `agents/`, `knowledge/`, `skills/future-web-architecture-directory/`, `skills/learn-taste/`, `commands/`, `hooks/` and `templates/`; the rest is generated.

## Caveats
The agentic web is moving fast. The knowledge base names emerging protocols, browser features and statistics; some are origin trials or drafts, and specifics change. The agents are instructed to verify those before recommending them, and you should too.

## License
MIT © sekhar7377
