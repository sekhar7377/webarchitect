"use client";
// A normal, accessible HTML form that is ALSO a declarative WebMCP tool.
// Browsers without WebMCP ignore the extra attributes; people and agents use the same form.
// State-changing tools must stay human-confirmed: `toolautosubmit="false"` means an agent can fill the
// form, but the visitor still presses Send.
import { useState } from "react";

type ToolInfo = { name: string; description: string; params: { name: string; description: string; required: boolean }[] };

function readDeclaredTools(): ToolInfo[] {
  return Array.from(document.querySelectorAll<HTMLFormElement>("form[toolname]")).map((f) => ({
    name: f.getAttribute("toolname") ?? "",
    description: f.getAttribute("tooldescription") ?? "",
    params: Array.from(f.querySelectorAll<HTMLInputElement>("[name]")).map((el) => ({
      name: el.name,
      description: el.getAttribute("toolparamdescription") ?? "",
      required: el.required,
    })),
  }));
}

export default function WebMcpContactForm() {
  const [sent, setSent] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [tools, setTools] = useState<ToolInfo[]>([]);
  const [log, setLog] = useState<string[]>([]);
  const isDev = process.env.NODE_ENV !== "production";
  const [supportsWebMcp, setSupportsWebMcp] = useState<boolean | null>(null);

  // Feature-detect when the inspector opens (an event handler), not in an effect: no extra render pass.
  const detectWebMcp = () => Boolean((navigator as Navigator & { modelContext?: unknown }).modelContext);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    // Replace with a Server Action / Route Handler that validates input server-side.
    if (isDev) setLog((l) => [`${new Date().toLocaleTimeString()} contact_studio(${JSON.stringify(data)})`, ...l].slice(0, 20));
    setSent(true);
  }

  return (
    <section aria-labelledby="contact-title" className="contact">
      <h2 id="contact-title">Contact</h2>
      {sent ? (
        <p role="status">Thanks — we&apos;ll reply within one business day.</p>
      ) : (
        <form
          onSubmit={onSubmit}
          toolname="contact_studio"
          tooldescription="Send a project enquiry to the studio. Requires the visitor's name, email and a short message."
          toolautosubmit="false"
        >
          <label>
            Name
            <input name="name" autoComplete="name" required toolparamdescription="Full name of the person enquiring" />
          </label>
          <label>
            Email
            <input name="email" type="email" autoComplete="email" required toolparamdescription="Email address for the reply" />
          </label>
          <label>
            Message
            <textarea name="message" rows={4} required minLength={10} toolparamdescription="Project summary, budget and timeline" />
          </label>
          <button type="submit">Send</button>
        </form>
      )}

      {isDev && (
        <div className="webmcp-inspector">
          <button
            type="button"
            aria-expanded={inspectorOpen}
            onClick={() => { setTools(readDeclaredTools()); setSupportsWebMcp(detectWebMcp()); setInspectorOpen((o) => !o); }}
          >
            WebMCP inspector (dev)
          </button>
          {inspectorOpen && (
            <div role="region" aria-label="WebMCP tools on this page">
              <p>Browser WebMCP support: {supportsWebMcp === null ? "checking…" : supportsWebMcp ? "yes" : "no (declarative attributes are ignored safely)"}</p>
              <ul>
                {tools.map((t) => (
                  <li key={t.name}>
                    <code>{t.name}</code>: {t.description}
                    <ul>{t.params.map((p) => <li key={p.name}><code>{p.name}</code>{p.required ? " (required)" : ""}: {p.description}</li>)}</ul>
                  </li>
                ))}
              </ul>
              <p>Calls:</p>
              <ol>{log.length ? log.map((l, i) => <li key={i}><code>{l}</code></li>) : <li>none yet</li>}</ol>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
