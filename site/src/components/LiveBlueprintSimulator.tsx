// "The product IS the demo": pick an archetype and watch @WebArchitect's blueprint morph (View Transitions, instant fallback).
import { useState } from "react";
import { flushSync } from "react-dom";
import { archetypes } from "../lib/content";
import { prefersReducedMotion } from "../lib/tier";
import CodeBlock from "./CodeBlock";

export default function LiveBlueprintSimulator() {
  const [id, setId] = useState(archetypes[0].id);
  const a = archetypes.find((x) => x.id === id)!; // derived, not stored

  function pick(next: string) {
    if (next === id) return;
    const apply = () => flushSync(() => setId(next));
    if (document.startViewTransition && !prefersReducedMotion()) document.startViewTransition(apply);
    else apply();
  }

  function onKey(e: React.KeyboardEvent, i: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const n = archetypes[(i + (e.key === "ArrowRight" ? 1 : archetypes.length - 1)) % archetypes.length];
    pick(n.id);
    document.getElementById(`arch-${n.id}`)?.focus();
  }

  return (
    <div className="sim">
      <div className="sim-tabs" role="tablist" aria-label="Website archetype">
        {archetypes.map((x, i) => (
          <button key={x.id} id={`arch-${x.id}`} role="tab" type="button" aria-selected={x.id === id} aria-controls="sim-panel"
            tabIndex={x.id === id ? 0 : -1} onClick={() => pick(x.id)} onKeyDown={(e) => onKey(e, i)}>{x.name}</button>
        ))}
      </div>

      <div id="sim-panel" className="sim-panel" role="tabpanel" aria-labelledby={`arch-${a.id}`} data-archetype={a.id}>
        <p className="sim-pitch vt-pitch">{a.pitch}</p>

        <div className="sim-grid">
          <section className="sim-card vt-map" aria-label="Dual-stack architecture map">
            <h3 className="sim-h">Dual-stack map</h3>
            <div className="stack-cols">
              <div><p className="stack-k">Human layer</p><ul>{a.human.map((h) => <li key={h}>{h}</li>)}</ul></div>
              <div><p className="stack-k is-agent">Agent layer</p><ul>{a.agent.map((h) => <li key={h}>{h}</li>)}</ul></div>
            </div>
          </section>

          <section className="sim-card vt-badges" aria-label="Maturity tiers">
            <h3 className="sim-h">Maturity</h3>
            <ul className="badges">{a.badges.map((b) => <li key={b.label}><span className={`tag ${b.tier.toLowerCase()}`}>{b.tier}</span>{b.label}</li>)}</ul>
          </section>

          <section className="sim-card vt-budget" aria-label="Hardware budget and fallback chain">
            <h3 className="sim-h">Budget & fallback chain</h3>
            <dl className="budget">{a.budget.map((b) => <div key={b.label}><dt>{b.label}</dt><dd>{b.value}</dd></div>)}</dl>
            <ol className="chain" aria-label="Fallback chain">{a.fallback.map((f) => <li key={f}>{f}</li>)}</ol>
          </section>

          <section className="sim-card vt-install" aria-label="Install manifest">
            <h3 className="sim-h">Section 5.5 install</h3>
            <CodeBlock label="npm" code={a.npm} />
            <CodeBlock label="On-demand MCP" code={a.mcp} />
          </section>
        </div>

        <div className="vt-prompt">
          <CodeBlock label="Claude Code · /architect-site" code={a.prompt} />
        </div>
      </div>
    </div>
  );
}
