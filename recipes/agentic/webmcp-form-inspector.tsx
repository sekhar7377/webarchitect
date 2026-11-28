// Recipe: Declarative WebMCP form + dev-only tool inspector
// One accessible HTML form serves people AND in-browser agents. Browsers without WebMCP ignore the
// extra attributes. State-changing tools stay human-confirmed: toolautosubmit="false" lets an agent
// fill the fields, but a person presses the button.
//
// WebMCP is a draft (Chrome origin trial / flag): re-check attribute names against the current spec.
// Wire `onSubmitData` to a Server Action / Route Handler that validates input on the server.
import { useCallback, useEffect, useId, useState, type FormEvent } from "react";

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- must match React's generic to merge
  interface FormHTMLAttributes<T> {
    toolname?: string;
    tooldescription?: string;
    toolautosubmit?: "true" | "false";
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface InputHTMLAttributes<T> { toolparamdescription?: string }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface TextareaHTMLAttributes<T> { toolparamdescription?: string }
}

export type ToolSchema = {
  name: string;
  description: string;
  autosubmit: string | null;
  inputSchema: { type: "object"; properties: Record<string, { type: "string"; description: string }>; required: string[] };
};

/** Reads every declarative WebMCP tool on the page into JSON Schema, exactly as an agent would see it. */
export function readDeclaredTools(root: ParentNode = document): ToolSchema[] {
  return Array.from(root.querySelectorAll<HTMLFormElement>("form[toolname]")).map((form) => {
    const fields = Array.from(form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("[name]"));
    return {
      name: form.getAttribute("toolname") ?? "",
      description: form.getAttribute("tooldescription") ?? "",
      autosubmit: form.getAttribute("toolautosubmit"),
      inputSchema: {
        type: "object",
        properties: Object.fromEntries(fields.map((f) => [f.name, { type: "string" as const, description: f.getAttribute("toolparamdescription") ?? "" }])),
        required: fields.filter((f) => f.required).map((f) => f.name),
      },
    };
  });
}

type LogEntry = { at: string; kind: "schema" | "call" | "info"; text: string };

type Props = {
  /** Server-side handler (Server Action / fetch to a Route Handler). Runs only after a person submits. */
  onSubmitData: (data: { name: string; email: string; message: string }) => Promise<void>;
  /** Show the inspector drawer. Defaults to on for localhost only. */
  showInspector?: boolean;
};

export default function WebMcpFormInspector({ onSubmitData, showInspector }: Props) {
  const ids = useId();
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [log, setLog] = useState<LogEntry[]>([]);
  const [tools, setTools] = useState<ToolSchema[]>([]);
  const [inspectorOn, setInspectorOn] = useState(false);

  useEffect(() => {
    setInspectorOn(showInspector ?? (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"));
  }, [showInspector]);

  const addLog = useCallback((kind: LogEntry["kind"], text: string) => {
    setLog((l) => [{ at: new Date().toLocaleTimeString(), kind, text }, ...l].slice(0, 30));
  }, []);

  const refreshSchemas = useCallback(() => {
    const found = readDeclaredTools();
    setTools(found);
    found.forEach((t) => addLog("schema", `${t.name}: ${Object.keys(t.inputSchema.properties).length} params, autosubmit=${t.autosubmit}`));
    const hasApi = "modelContext" in navigator;
    addLog("info", hasApi ? "navigator.modelContext present: WebMCP-capable browser" : "navigator.modelContext absent: attributes are ignored safely by this browser");
  }, [addLog]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = { name: String(fd.get("name") ?? ""), email: String(fd.get("email") ?? ""), message: String(fd.get("message") ?? "") };
    addLog("call", `contact_studio(${JSON.stringify({ ...data, message: `${data.message.slice(0, 40)}…` })})`);
    setStatus("sending");
    try {
      await onSubmitData(data);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section aria-labelledby={`${ids}-title`}>
      <h2 id={`${ids}-title`}>Contact</h2>
      {status === "sent" ? (
        <p role="status">Thanks. We reply within one business day.</p>
      ) : (
        <form
          onSubmit={onSubmit}
          toolname="contact_studio"
          tooldescription="Send a project enquiry to the studio. Requires the visitor's name, email and a short message. A person must press Send."
          toolautosubmit="false"
          aria-describedby={`${ids}-hint`}
        >
          <p id={`${ids}-hint`}>All fields are required.</p>
          <label htmlFor={`${ids}-name`}>Name</label>
          <input id={`${ids}-name`} name="name" autoComplete="name" required toolparamdescription="Full name of the person enquiring" />
          <label htmlFor={`${ids}-email`}>Email</label>
          <input id={`${ids}-email`} name="email" type="email" autoComplete="email" required toolparamdescription="Email address for the reply" />
          <label htmlFor={`${ids}-message`}>Message</label>
          <textarea id={`${ids}-message`} name="message" rows={4} minLength={10} required toolparamdescription="Project summary, budget and timeline" />
          <button type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send"}</button>
          {status === "error" && <p role="alert">Sending failed. Please try again.</p>}
        </form>
      )}

      {inspectorOn && (
        <details onToggle={(e) => { if ((e.currentTarget as HTMLDetailsElement).open) refreshSchemas(); }}>
          <summary>WebMCP inspector (dev)</summary>
          <h3>Tool schemas on this page</h3>
          <pre style={{ overflowX: "auto", maxHeight: 280 }}>{JSON.stringify(tools, null, 2)}</pre>
          <h3>Calls</h3>
          <ol aria-live="polite">
            {log.length ? log.map((l, i) => <li key={i}><time>{l.at}</time> <b>{l.kind}</b> <code>{l.text}</code></li>) : <li>No events yet.</li>}
          </ol>
        </details>
      )}
    </section>
  );
}
