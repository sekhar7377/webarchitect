// Recipe: On-device Prompt API (Chrome / Edge `LanguageModel`) with the 3-State UX Contract
//   ready        -> the model is on the device: run locally, nothing leaves the browser.
//   downloadable -> download ONLY after an explicit click, with progress and a Cancel button.
//   unavailable  -> show why, and call the cloud ONLY after the visitor ticks an explicit opt-in.
//
// The Prompt API ships behind origin trials / flags and its surface still changes: the types below
// match the current explainer (LanguageModel.availability / create / prompt / destroy). Re-check
// them against the browser's release notes before shipping.
import { useCallback, useEffect, useRef, useState } from "react";

type Availability = "unavailable" | "downloadable" | "downloading" | "available";
type DownloadProgressEvent = Event & { loaded: number };
type CreateMonitor = { addEventListener: (type: "downloadprogress", cb: (e: DownloadProgressEvent) => void) => void };
type LanguageModelSession = {
  prompt: (input: string, options?: { signal?: AbortSignal }) => Promise<string>;
  destroy: () => void;
};
type LanguageModelStatic = {
  availability: (options?: Record<string, unknown>) => Promise<Availability>;
  create: (options?: { signal?: AbortSignal; monitor?: (m: CreateMonitor) => void; initialPrompts?: Array<{ role: "system" | "user" | "assistant"; content: string }> }) => Promise<LanguageModelSession>;
};

declare global {
  // eslint-disable-next-line no-var
  var LanguageModel: LanguageModelStatic | undefined;
}

type UiState = "checking" | "ready" | "downloadable" | "downloading" | "unavailable";

type Props = {
  /** System instruction for the on-device session. */
  systemPrompt: string;
  /** Cloud fallback. Called ONLY after the visitor opts in on the unavailable path. */
  onCloudFallback: (input: string) => Promise<string>;
  /** Approximate download size shown before the visitor agrees to download. */
  downloadSizeLabel?: string;
  /** Name of the cloud provider shown in the opt-in notice. */
  cloudProviderName?: string;
};

export default function PromptApi3State({ systemPrompt, onCloudFallback, downloadSizeLabel = "a few GB, one time", cloudProviderName = "our server" }: Props) {
  const [ui, setUi] = useState<UiState>("checking");
  const [progress, setProgress] = useState(0);
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [busy, setBusy] = useState(false);
  const [cloudOptIn, setCloudOptIn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const session = useRef<LanguageModelSession | null>(null);
  const abort = useRef<AbortController | null>(null);

  const createSession = useCallback(async (signal: AbortSignal, onProgress?: (p: number) => void) => {
    const api = globalThis.LanguageModel;
    if (!api) throw new Error("Prompt API not present");
    session.current = await api.create({
      signal,
      initialPrompts: [{ role: "system", content: systemPrompt }],
      monitor: onProgress ? (m) => m.addEventListener("downloadprogress", (e) => onProgress(e.loaded)) : undefined,
    });
  }, [systemPrompt]);

  useEffect(() => {
    let alive = true;
    const api = globalThis.LanguageModel;
    if (!api) { setUi("unavailable"); return; }
    api.availability().then(async (a) => {
      if (!alive) return;
      if (a === "available") {
        const ctl = new AbortController();
        abort.current = ctl;
        try { await createSession(ctl.signal); if (alive) setUi("ready"); } catch { if (alive) setUi("unavailable"); }
      } else if (a === "downloadable" || a === "downloading") {
        setUi("downloadable"); // never start a multi-GB download without an explicit click
      } else {
        setUi("unavailable");
      }
    }).catch(() => { if (alive) setUi("unavailable"); });
    return () => {
      alive = false;
      abort.current?.abort();
      session.current?.destroy();
      session.current = null;
    };
  }, [createSession]);

  async function startDownload() {
    const ctl = new AbortController();
    abort.current = ctl;
    setUi("downloading");
    setProgress(0);
    try {
      await createSession(ctl.signal, setProgress);
      setUi("ready");
    } catch {
      setUi(ctl.signal.aborted ? "downloadable" : "unavailable");
    }
  }

  function cancelDownload() {
    abort.current?.abort();
    setUi("downloadable");
  }

  async function run() {
    if (!input.trim()) return;
    setBusy(true);
    setError(null);
    setOutput("");
    try {
      if (ui === "ready" && session.current) {
        setOutput(await session.current.prompt(input));
      } else if (ui === "unavailable" && cloudOptIn) {
        setOutput(await onCloudFallback(input));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  const canRun = ui === "ready" || (ui === "unavailable" && cloudOptIn);

  return (
    <section aria-labelledby="ai-title" aria-busy={busy || ui === "checking"}>
      <h2 id="ai-title">Summarize</h2>
      <p role="status">
        {ui === "checking" && "Checking for on-device AI…"}
        {ui === "ready" && "On-device AI ready. Your text never leaves this browser."}
        {ui === "downloadable" && `On-device AI is available as a download (${downloadSizeLabel}).`}
        {ui === "downloading" && `Downloading the on-device model: ${Math.round(progress * 100)}%`}
        {ui === "unavailable" && "On-device AI isn't available in this browser."}
      </p>

      {ui === "downloadable" && <button type="button" onClick={startDownload}>Download on-device model</button>}
      {ui === "downloading" && (
        <div>
          <progress max={1} value={progress} aria-label="Model download progress" />
          <button type="button" onClick={cancelDownload}>Cancel download</button>
        </div>
      )}
      {ui === "unavailable" && (
        <label>
          <input type="checkbox" checked={cloudOptIn} onChange={(e) => setCloudOptIn(e.target.checked)} />
          {` Send my text to ${cloudProviderName} to process it. Nothing is sent until I tick this box and press Run.`}
        </label>
      )}

      <label htmlFor="ai-input">Text</label>
      <textarea id="ai-input" rows={6} value={input} onChange={(e) => setInput(e.target.value)} />
      <button type="button" onClick={run} disabled={!canRun || busy}>{busy ? "Running…" : "Run"}</button>
      {error && <p role="alert">{error}</p>}
      {output && <output htmlFor="ai-input">{output}</output>}
    </section>
  );
}
