// Sets one version everywhere it appears: node scripts/set-version.mjs 2.1.0
import { readFileSync, writeFileSync } from "node:fs";
const v = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(v || "")) { console.error("usage: node scripts/set-version.mjs X.Y.Z"); process.exit(1); }
const edit = (f, fn) => { const t = readFileSync(f, "utf8"); const n = fn(t); writeFileSync(f, n); console.log(`${f}: ${t === n ? "unchanged" : "updated"}`); };
for (const f of [".claude-plugin/plugin.json", ".claude-plugin/marketplace.json", "package.json"])
  edit(f, (t) => t.replace(/"version":\s*"\d+\.\d+\.\d+"/g, `"version": "${v}"`));
edit("docs/index.html", (t) => t.replace(/"softwareVersion":\s*"\d+\.\d+\.\d+"/, `"softwareVersion": "${v}"`));
