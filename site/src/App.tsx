import { Suspense, lazy, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { counts, installTabs, REPO, squad, stages, VERSION } from "./lib/content";
import { setupMotion } from "./lib/motion";
import { detectTier, prefersReducedMotion, type TierInfo } from "./lib/tier";
import { registerWebMcp } from "./lib/webmcp";
import CodeBlock from "./components/CodeBlock";
import LiveBlueprintSimulator from "./components/LiveBlueprintSimulator";
import AgentXRayOverlay from "./components/AgentXRayOverlay";
import { StaticLayer } from "./components/StaticMonolith";

// three/webgpu is split into its own chunk and only downloaded on mid/high tiers.
const SpatialCoreCanvas = lazy(() => import("./components/SpatialCoreCanvas"));

type View = "human" | "xray";

export default function App() {
  const [view, setView] = useState<View>(() => (location.hash === "#agent" ? "xray" : "human"));
  const [tier, setTier] = useState<TierInfo | null>(null);
  const isXRay = view === "xray";

  useEffect(() => { detectTier().then(setTier); }, []);
  useEffect(() => registerWebMcp(), []);

  function switchView(next: View) {
    if (next === view) return;
    history.replaceState(null, "", next === "xray" ? "#agent" : location.pathname + location.search);
    const apply = () => {
      flushSync(() => setView(next));
      window.scrollTo({ top: 0, behavior: "instant" });
      document.getElementById(next === "xray" ? "xray-title" : "hero-title")?.focus({ preventScroll: true });
    };
    if (document.startViewTransition && !prefersReducedMotion()) document.startViewTransition(apply);
    else apply();
  }

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="topbar">
        <div className="wrap topbar-in">
          <a className="brand" href="#top" onClick={() => switchView("human")}>WebArchitect <span className="ver">v{VERSION}</span></a>
          <div className="view-toggle" role="group" aria-label="View this site as">
            <button type="button" aria-pressed={!isXRay} onClick={() => switchView("human")}>Human</button>
            <button type="button" aria-pressed={isXRay} onClick={() => switchView("xray")}>Agent X-Ray</button>
          </div>
          <nav className="links" aria-label="Main">
            <a href="#simulator" onClick={() => switchView("human")}>Simulator</a>
            <a href="#install" onClick={() => switchView("human")}>Install</a>
            <a href={REPO}>GitHub</a>
          </nav>
        </div>
      </header>

      <main id="main" className="wrap">
        {isXRay ? <AgentXRayOverlay /> : <HumanView tier={tier} />}
      </main>

      <footer className="wrap footer">
        <span>WebArchitect · MIT · by <a href="https://github.com/sekhar7377">sekhar7377</a></span>
        <nav aria-label="Machine-readable files" className="machine">
          <a href={REPO}>GitHub</a><span aria-hidden="true">·</span>
          <a href={import.meta.env.BASE_URL + "llms.txt"}>llms.txt</a><span aria-hidden="true">·</span>
          <a href={import.meta.env.BASE_URL + "agents.md"}>agents.md</a><span aria-hidden="true">·</span>
          <a href={import.meta.env.BASE_URL + "robots.txt"}>robots.txt</a>
        </nav>
      </footer>
    </>
  );
}

function HumanView({ tier }: { tier: TierInfo | null }) {
  const [tab, setTab] = useState(installTabs[0].id);
  const active = installTabs.find((t) => t.id === tab)!;

  useEffect(() => setupMotion(), []);

  return (
    <>
      <div className="spatial-stage" aria-hidden={tier?.tier !== "low"}>
        {tier === null ? <StaticLayer reason="detecting" />
          : tier.tier === "low" ? <StaticLayer reason={tier.reason} />
          : <Suspense fallback={<StaticLayer reason="loading 3D" />}><SpatialCoreCanvas tier={tier.tier} reason={tier.reason} /></Suspense>}
      </div>

      <div id="spatial-track">
        <section className="hero" id="top" aria-labelledby="hero-title">
          <p className="eyebrow hero-fade">Open-source agent squad · MIT · v{VERSION}</p>
          <h1 id="hero-title" tabIndex={-1}>
            <span className="hero-line"><span>Architect websites</span></span>
            <span className="hero-line"><span>for humans <em>and</em></span></span>
            <span className="hero-line"><span>the agents.</span></span>
          </h1>
          <p className="lede hero-fade">A four-agent web squad you drop into any coding tool. Give it a brief; it returns the human experience, the AI-agent layer, the GPU and motion stack, the exact tools to install, builder briefs and an independent QA contract. The monolith behind this text is that idea, rendered live.</p>
          <div className="hero-fade hero-cmd"><CodeBlock label="Terminal · any project" code="npx -y github:sekhar7377/webarchitect init" prompt /></div>
          <p className="tools hero-fade">Claude Code · Codex · Google Antigravity · Cursor · any MCP client. No API key: it runs on your own model.</p>
        </section>

        <section id="package" className="stages" aria-labelledby="stages-title">
          <h2 id="stages-title" className="stages-title">Six sections. Every time.</h2>
          <p className="sub">Scroll: the Human Layer splits open to show the Agent Execution Lattice inside, one stage of the Architecture Package at a time.</p>
          <ol className="stage-list">
            {stages.map((s) => (
              <li key={s.n} className="stage"><span className="n">{s.n}</span><h3>{s.title}</h3><p>{s.body}</p></li>
            ))}
          </ol>
        </section>
      </div>

      <section className="plain" aria-labelledby="squad-title">
        <h2 id="squad-title">The squad.</h2>
        <ul className="squad">{squad.map((s) => <li key={s.name}><span className="n">{s.role}</span><h3>{s.name}</h3><p>{s.body}</p></li>)}</ul>
        <p className="inbox">In the box: <b>{counts.agents}</b> agents · <b>{counts.skills}</b> skills · <b>{counts.commands}</b> slash commands · <b>{counts.hooks}</b> guardrail hooks · <b>{counts.mcpServers}</b> bundled MCP servers · <b>{counts.starters}</b> tested Next.js 16 starter</p>
      </section>

      <section id="simulator" className="plain" aria-labelledby="sim-title">
        <h2 id="sim-title">The product is the demo.</h2>
        <p className="sub">Pick a website archetype and watch @WebArchitect's blueprint change: dual-stack map, maturity tiers, install manifest, budgets and a ready prompt.</p>
        <LiveBlueprintSimulator />
      </section>

      <section className="plain" aria-labelledby="tiers-title">
        <h2 id="tiers-title">Honest about maturity.</h2>
        <ul className="tiers">
          <li><span className="tag t1">T1</span><h3>Ship today</h3><p>Cross-browser now: Schema.org, scroll-driven CSS, View Transitions, Core Web Vitals budgets.</p></li>
          <li><span className="tag t2">T2</span><h3>Enhance progressively</h3><p>WebGPU, WebMCP and emerging protocols, always behind feature detection with a tested fallback.</p></li>
          <li><span className="tag t3">T3</span><h3>Design the seam</h3><p>2027–2030 horizon: clean abstraction points today, so adopting later needs no rewrite.</p></li>
        </ul>
      </section>

      <section id="install" className="plain" aria-labelledby="install-title">
        <h2 id="install-title">Install</h2>
        <p className="sub">As a Claude Code plugin, as project files, or as an MCP server available everywhere.</p>
        <div className="tabs" role="tablist" aria-label="Install method">
          {installTabs.map((t, i) => (
            <button key={t.id} id={`tab-${t.id}`} role="tab" type="button" aria-selected={t.id === tab} aria-controls="install-panel" tabIndex={t.id === tab ? 0 : -1}
              onClick={() => setTab(t.id)}
              onKeyDown={(e) => {
                if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                const n = installTabs[(i + (e.key === "ArrowRight" ? 1 : installTabs.length - 1)) % installTabs.length];
                setTab(n.id); document.getElementById(`tab-${n.id}`)?.focus();
              }}>{t.label}</button>
          ))}
        </div>
        <div id="install-panel" role="tabpanel" aria-labelledby={`tab-${active.id}`} className="install-panel">
          {active.blocks.map((b) => <CodeBlock key={b.label} label={b.label} code={b.code} />)}
          <p className="note">{active.note}</p>
        </div>
      </section>
    </>
  );
}
