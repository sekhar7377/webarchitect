// Smoke test: start the MCP server, run the handshake, list tools, call the main tool.
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const p = spawn(process.execPath, [join(root, "server.mjs")], { stdio: ["pipe", "pipe", "inherit"] });
const msgs = [
  { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "0" } } },
  { jsonrpc: "2.0", method: "notifications/initialized" },
  { jsonrpc: "2.0", id: 2, method: "tools/list" },
  { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "webarchitect", arguments: { brief: "A portfolio site for a film studio" } } },
  { jsonrpc: "2.0", id: 4, method: "resources/read", params: { uri: "webarchitect://directory" } },
  { jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "webarchitect_squad", arguments: { agent: "vanguard" } } },
];
let buf = "", got = {};
p.stdout.on("data", (d) => {
  buf += d; let i;
  while ((i = buf.indexOf("\n")) >= 0) { const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1); got[m.id] = m; }
  if (Object.keys(got).length >= 5) {
    const ok = got[1].result?.serverInfo?.name === "webarchitect"
      && got[2].result?.tools?.length === 9
      && got[5].result?.content?.[0]?.text.includes("Gate 5: Diff-vs-Summary Reconciliation")
      && got[3].result?.content?.[0]?.text.includes("project-design-system")
      && got[3].result?.content?.[0]?.text.includes("Future-Web Architecture Package")
      && got[3].result.content[0].text.includes("The 7 Non-Negotiable Laws")
      && got[3].result.content[0].text.includes("Lethal Trifecta isolation")
      && got[3].result.content[0].text.includes("film studio")
      && got[4].result?.contents?.[0]?.text.includes("Maturity Tiers");
    console.log(ok ? "PASS: handshake, tools/list, webarchitect, squad, resources/read" : "FAIL: " + JSON.stringify(got).slice(0, 400));
    p.kill(); process.exit(ok ? 0 : 1);
  }
});
for (const m of msgs) p.stdin.write(JSON.stringify(m) + "\n");
setTimeout(() => { console.log("FAIL: timeout"); p.kill(); process.exit(1); }, 5000);
