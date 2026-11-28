// Two-row code card: a header bar (label left, Copy right) above a horizontally scrollable <pre>.
// The button is never positioned over the code, so nothing overlaps at 320–430 px.
import { useRef, useState, type ReactNode } from "react";

type Props = { label: string; code: string; prompt?: boolean; tall?: boolean; actions?: ReactNode; html?: string; ariaLabel?: string };

export default function CodeBlock({ label, code, prompt, tall, actions, html, ariaLabel }: Props) {
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");
  const codeRef = useRef<HTMLElement>(null);
  const timer = useRef<number | undefined>(undefined);

  async function copy() {
    try { await navigator.clipboard.writeText(code); setState("copied"); }
    catch {
      const el = codeRef.current;
      if (el) { const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s?.removeAllRanges(); s?.addRange(r); }
      setState("manual");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 1500);
  }

  return (
    <div className={`code-card${tall ? " is-tall" : ""}`}>
      <div className="code-bar">
        <span className="code-label">{label}</span>
        <span className="code-actions">
          {actions}
          <button type="button" className="copy" onClick={copy} aria-label={`Copy ${label}`}>
            {state === "copied" ? "Copied" : state === "manual" ? "Press Ctrl+C" : "Copy"}
          </button>
        </span>
      </div>
      <pre tabIndex={tall ? 0 : undefined} aria-label={ariaLabel}>
        {html !== undefined
          ? <code ref={codeRef} dangerouslySetInnerHTML={{ __html: html }} />
          : <code ref={codeRef}>{prompt && <span className="prompt" aria-hidden="true">$ </span>}{code}</code>}
      </pre>
      <span className="sr-only" role="status" aria-live="polite">{state === "copied" ? "Copied to clipboard" : state === "manual" ? "Text selected, press Control C" : ""}</span>
    </div>
  );
}
