// Agent X-Ray: the same site as an agent receives it: llms.txt, agents.md, JSON-LD, the WebMCP tool schema,
// a declarative WebMCP "Test Brief" form (a person submits; toolautosubmit="false") and a live inspector drawer.
import { useEffect, useState } from "react";
import { archetypes } from "../lib/content";
import { addLog, blueprintTool, declaredFormTools, useWebMcpLog } from "../lib/webmcp";
import CodeBlock from "./CodeBlock";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const md = (s: string) => esc(s).split("\n").map((l) => {
  if (/^#{1,6} /.test(l)) return `<span class="hl-h">${l}</span>`;
  if (/^&gt; /.test(l)) return `<span class="hl-m">${l}</span>`;
  return l.replace(/`([^`]+)`/g, '<span class="hl-c">`$1`</span>').replace(/\]\(([^)]+)\)/g, '](<span class="hl-l">$1</span>)').replace(/^(\s*[-*|] )/, '<span class="hl-m">$1</span>');
}).join("\n");
const json = (s: string) => esc(s).replace(/("(?:\\.|[^"\\])*")(\s*:)?|\b(-?\d+(?:\.\d+)?|true|false|null)\b/g,
  (_m, str: string, colon: string, num: string) => (str ? (colon ? `<span class="hl-k">${str}</span>${colon}` : `<span class="hl-s">${str}</span>`) : `<span class="hl-n">${num}</span>`));

const BASE = import.meta.env.BASE_URL;
const SITE = "https://sekhar7377.github.io/webarchitect/";

export default function AgentXRayOverlay() {
  const [files, setFiles] = useState<Record<string, string>>({});
  const [toolSchema, setToolSchema] = useState("");
  const [brief, setBrief] = useState<string | null>(null);
  const [arch, setArch] = useState(archetypes[0].id);
  const log = useWebMcpLog();
  const ld = JSON.stringify(JSON.parse(document.getElementById("jsonld")?.textContent ?? "{}"), null, 2);

  useEffect(() => {
    // Fetch both files in parallel (no waterfall).
    Promise.all(["llms.txt", "agents.md"].map(async (f) => {
      try { const r = await fetch(BASE + f); if (!r.ok) throw new Error(String(r.status)); return [f, await r.text()] as const; }
      catch (e) { return [f, `Could not load ${f} (${(e as Error).message}). Open ${SITE}${f}`] as const; }
    })).then((pairs) => setFiles(Object.fromEntries(pairs)));
    const declared = declaredFormTools();
    const { execute: _omit, ...imperative } = blueprintTool;
    void _omit;
    setToolSchema(JSON.stringify({ declarative: declared, imperative: [imperative] }, null, 2));
    declared.forEach((t) => addLog("register", `declarative <form toolname="${t.name}"> found (${Object.keys(t.inputSchema.properties).length} params, autosubmit=${t.autosubmit})`));
  }, []);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    addLog("invoke", `submit_test_brief(${JSON.stringify(data)})`);
    const out = `/architect-site ${data.site_type} for ${data.audience}. Must-have: ${data.must_have}. Apply the anti-static-brochure gate and 3-tier device scaling.`;
    setBrief(out);
    addLog("result", "brief preview generated locally (nothing was sent anywhere)");
  }

  async function runTool() {
    addLog("invoke", `${blueprintTool.name}({"archetype":"${arch}"})`);
    const r = await blueprintTool.execute({ archetype: arch });
    addLog("result", r.content[0].text.slice(0, 160) + "…");
  }

  return (
    <div className="xray">
      <section className="xray-head">
        <p className="eyebrow">Agent X-Ray · the same site, machine layer</p>
        <h1 id="xray-title" tabIndex={-1}>What an agent <em>receives.</em></h1>
        <p className="lede">An AI agent doesn't need the monolith. It reads <code>llms.txt</code> for the map, <code>agents.md</code> for the rules, JSON-LD for facts, and WebMCP tools to act. Everything below is live from this page.</p>
        <p className="note">GitHub Pages can't switch to Markdown on <code>Accept: text/markdown</code>, so agents fetch these files directly; the repo's Next.js 16 starter shows real negotiation.</p>
        <CodeBlock label="Terminal · curl" code={`curl -s ${SITE}llms.txt`} prompt />
      </section>

      <div className="xray-grid">
        <div><h2>llms.txt</h2><CodeBlock tall label="text/markdown · /llms.txt" code={files["llms.txt"] ?? ""} html={files["llms.txt"] ? md(files["llms.txt"]) : "Loading…"} ariaLabel="llms.txt contents" actions={<a href={BASE + "llms.txt"}>Raw</a>} /></div>
        <div><h2>agents.md</h2><CodeBlock tall label="text/markdown · /agents.md" code={files["agents.md"] ?? ""} html={files["agents.md"] ? md(files["agents.md"]) : "Loading…"} ariaLabel="agents.md contents" actions={<a href={BASE + "agents.md"}>Raw</a>} /></div>
        <div><h2>Schema.org JSON-LD</h2><CodeBlock tall label="application/ld+json · inline" code={ld} html={json(ld)} ariaLabel="JSON-LD contents" /></div>
        <div><h2>WebMCP tool schema</h2><CodeBlock tall label="WebMCP · registered on this page" code={toolSchema} html={json(toolSchema)} ariaLabel="WebMCP tool schema" /></div>
      </div>

      <section className="xray-tools" aria-labelledby="tb-title">
        <h2 id="tb-title">Try the tools</h2>
        <div className="xray-tool-grid">
          <form className="brief-form" onSubmit={onSubmit}
            toolname="submit_test_brief"
            tooldescription="Draft a WebArchitect /architect-site brief from a site type, audience and must-have feature. Runs locally and sends nothing; a person presses the button."
            toolautosubmit="false">
            <p className="form-k">Declarative WebMCP · <code>submit_test_brief</code></p>
            <label>Site type<input name="site_type" required defaultValue="Luxury 3D flagship" toolparamdescription="Kind of website, for example Luxury 3D flagship" /></label>
            <label>Audience<input name="audience" required defaultValue="a Swiss watch brand" toolparamdescription="Who the site is for" /></label>
            <label>Must-have<input name="must_have" required defaultValue="a live movement the visitor can open" toolparamdescription="The one feature the site cannot ship without" /></label>
            <button type="submit" className="btn">Draft brief</button>
          </form>
          <div className="tool-run">
            <p className="form-k">Imperative WebMCP · <code>{blueprintTool.name}</code></p>
            <label>Archetype
              <select value={arch} onChange={(e) => setArch(e.target.value)}>{archetypes.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
            </label>
            <button type="button" className="btn" onClick={runTool}>Run tool</button>
            {brief && <CodeBlock label="Brief preview · /architect-site" code={brief} />}
          </div>
        </div>
      </section>

      <details className="inspector" open>
        <summary>WebMCP Inspector <span className="count">{log.length}</span></summary>
        <ol className="log" aria-live="polite">
          {log.length ? log.map((l, i) => <li key={i} className={`log-${l.kind}`}><time>{l.at}</time><b>{l.kind}</b><span>{l.text}</span></li>) : <li>No events yet.</li>}
        </ol>
      </details>
    </div>
  );
}
