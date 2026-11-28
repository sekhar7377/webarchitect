// WebMCP: declarative form tools + an imperative tool, with an in-page inspector log.
// WebMCP is a draft (Chrome origin trial / flag). Where `navigator.modelContext` is absent we say so in the log
// instead of pretending; the declarative <form toolname> attributes are still in the DOM for WebMCP-capable agents.
import { useSyncExternalStore } from "react";
import { archetypes } from "./content";

export type LogEntry = { at: string; kind: "register" | "invoke" | "result" | "info"; text: string };
let log: LogEntry[] = [];
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
export function addLog(kind: LogEntry["kind"], text: string) {
  log = [{ at: new Date().toLocaleTimeString(), kind, text }, ...log].slice(0, 40);
  emit();
}
export const useWebMcpLog = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => log);

export const blueprintTool = {
  name: "get_archetype_blueprint",
  description: "Return WebArchitect's dual-stack blueprint (human layer, agent layer, maturity tiers, install commands, budget, fallback chain) for one website archetype. Read-only.",
  inputSchema: {
    type: "object",
    properties: { archetype: { type: "string", enum: archetypes.map((a) => a.id), description: "luxury | cad | commerce | localai" } },
    required: ["archetype"],
  },
  execute: async ({ archetype }: { archetype: string }) => {
    const a = archetypes.find((x) => x.id === archetype);
    if (!a) return { content: [{ type: "text", text: `Unknown archetype: ${archetype}` }] };
    const { name, human, agent, badges, npm, mcp, budget, fallback } = a;
    return { content: [{ type: "text", text: JSON.stringify({ name, human, agent, badges, npm, mcp, budget, fallback }, null, 2) }] };
  },
};

type ModelContext = { registerTool?: (t: unknown) => unknown; provideContext?: (c: unknown) => unknown };

export function declaredFormTools() {
  return Array.from(document.querySelectorAll<HTMLFormElement>("form[toolname]")).map((f) => ({
    name: f.getAttribute("toolname"),
    description: f.getAttribute("tooldescription"),
    autosubmit: f.getAttribute("toolautosubmit"),
    inputSchema: {
      type: "object",
      properties: Object.fromEntries(Array.from(f.querySelectorAll<HTMLInputElement>("[name]")).map((el) => [el.name, { type: "string", description: el.getAttribute("toolparamdescription") ?? "" }])),
      required: Array.from(f.querySelectorAll<HTMLInputElement>("[name][required]")).map((el) => el.name),
    },
  }));
}

let registered = false;
export function registerWebMcp(): () => void {
  if (registered) return () => {};
  registered = true;
  const mc = (navigator as Navigator & { modelContext?: ModelContext }).modelContext;
  let cleanup: unknown = null;
  try {
    if (mc?.registerTool) { cleanup = mc.registerTool(blueprintTool); addLog("register", `navigator.modelContext.registerTool("${blueprintTool.name}")`); }
    else if (mc?.provideContext) { mc.provideContext({ tools: [blueprintTool] }); addLog("register", `navigator.modelContext.provideContext({ tools: ["${blueprintTool.name}"] })`); }
    else addLog("info", `navigator.modelContext is not available in this browser (WebMCP is a draft behind an origin trial / flag). Imperative registration skipped; "${blueprintTool.name}" can still be run below.`);
  } catch (e) { addLog("info", `WebMCP registration failed: ${(e as Error).message}`); }
  return () => {
    registered = false;
    const c = cleanup as { unregister?: () => void } | (() => void) | null;
    if (typeof c === "function") c(); else c?.unregister?.();
  };
}
