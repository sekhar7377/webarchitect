#!/usr/bin/env node
// v4 verification suite (zero dependencies). Run: node scripts/verify-v4.mjs [--require-typecheck]
//  1. node --check on every .mjs (server, lib, hooks, scripts)
//  2. MCP smoke test of all 9 tools, incl. recommend_stack (5 archetypes), get_recipe (list + 6 recipes),
//     get_cinematography (4 presets) and lint_architecture
//  3. A deliberately broken project fed to lint_architecture AND the PostToolUse hook: every rule must fire
//  4. Clean code (recipes, site/, starter) must lint with zero errors; skill <-> data numbers must match
//  5. Strict TypeScript type-check of all 6 recipes against real installed packages
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { lintFiles, RULES } from "../lib/lint-rules.mjs";
import { PRESETS, CAMERA } from "../lib/cinematography.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const requireTypecheck = process.argv.includes("--require-typecheck");
let failures = 0, passes = 0;
const ok = (cond, label, detail = "") => {
  if (cond) { passes++; console.log(`  ✓ ${label}`); }
  else { failures++; console.log(`  ✗ ${label}${detail ? `\n      ${detail}` : ""}`); }
};
const walk = (d) => readdirSync(d).flatMap((n) => {
  if (["node_modules", ".next", "dist"].includes(n)) return [];
  const p = join(d, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

// ---------- 1. syntax ----------
console.log("1. node --check");
const mjs = ["server.mjs", ...["lib", "hooks/scripts", "scripts"].flatMap((d) => walk(join(root, d)).filter((f) => f.endsWith(".mjs")).map((f) => relative(root, f)))];
for (const f of mjs) {
  const r = spawnSync(process.execPath, ["--check", join(root, f)], { encoding: "utf8" });
  ok(r.status === 0, `node --check ${f.replace(/\\/g, "/")}`, r.stderr.trim());
}

// ---------- broken fixture: every rule must fire ----------
const BROKEN = [
  { filename: "middleware.ts", content: `import { NextResponse } from "next/server";\nexport function middleware() {\n  return NextResponse.next();\n}\n` },
  { filename: "proxy.ts", content: `export const runtime = "edge";\nexport function proxy() { return null; }\n` },
  { filename: "components/Hero.tsx", content: [
    `import { useEffect } from "react";`,
    `import gsap from "gsap";`,
    `import * as THREE from "three/webgpu";`,
    `export default function Hero() {`,
    `  useEffect(() => {`,
    `    const renderer = new THREE.WebGPURenderer({ alpha: true });`,
    `    renderer.setPixelRatio(window.devicePixelRatio);`,
    `    gsap.to(".x", { opacity: 1 });`,
    `    // TODO: add the real 3D scene here`,
    `  }, []);`,
    `  return <div style={{ color: "#ff00aa" }} />;`,
    `}`,
  ].join("\n") },
  { filename: "app/styles.css", content: `.webgl-stage { position: fixed; inset: 0; }\n.hero { color: white; }\n` },
  { filename: "package.json", content: JSON.stringify({ name: "broken", dependencies: { zod: "4.1.0", next: "16.4.6" } }, null, 2) },
];
const EXPECTED = ["next16-middleware", "next16-proxy-runtime", "dpr-uncapped", "webgpu-init", "webgpu-dispose", "reduced-motion", "zod-version", "raw-hex", "canvas-stacking", "placeholder"];

// ---------- 2. MCP smoke test ----------
console.log("2. MCP server: all tools");
const server = spawn(process.execPath, [join(root, "server.mjs")], { stdio: ["pipe", "pipe", "pipe"] });
let buf = "";
const waiting = new Map();
server.stdout.on("data", (d) => {
  buf += d;
  let i;
  while ((i = buf.indexOf("\n")) >= 0) {
    const line = buf.slice(0, i); buf = buf.slice(i + 1);
    try { const m = JSON.parse(line); waiting.get(m.id)?.(m); waiting.delete(m.id); } catch { /* not JSON-RPC */ }
  }
});
let nextId = 1;
const rpc = (method, params = {}) => new Promise((res, rej) => {
  const id = nextId++;
  const t = setTimeout(() => rej(new Error(`timeout: ${method}`)), 15000);
  waiting.set(id, (m) => { clearTimeout(t); res(m); });
  server.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
});
const call = (name, args = {}) => rpc("tools/call", { name, arguments: args });
const textOf = (m) => m.result?.content?.[0]?.text ?? "";

try {
  const init = await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "verify-v4", version: "1" } });
  ok(init.result?.serverInfo?.name === "webarchitect", `initialize (server ${init.result?.serverInfo?.version})`);
  const list = await rpc("tools/list");
  const names = (list.result?.tools ?? []).map((t) => t.name);
  const want = ["webarchitect", "webarchitect_squad", "webarchitect_knowledge", "webarchitect_directory", "webarchitect_toolchain", "recommend_stack", "get_recipe", "get_cinematography", "lint_architecture"];
  ok(want.every((n) => names.includes(n)) && names.length === want.length, `tools/list = ${names.length} tools`, `got: ${names.join(", ")}`);

  ok(textOf(await call("webarchitect", { brief: "a watch brand flagship" })).includes("watch brand"), "webarchitect returns the brief prompt");
  for (const agent of ["forge", "kinetic", "vanguard"]) ok(textOf(await call("webarchitect_squad", { agent })).includes("mandatory_execution_sequence") || agent === "vanguard" && textOf(await call("webarchitect_squad", { agent })).includes("Mandatory execution sequence"), `webarchitect_squad ${agent} includes the execution sequence`);
  for (const t of ["webarchitect_knowledge", "webarchitect_directory", "webarchitect_toolchain"]) ok(textOf(await call(t)).length > 1000, `${t} returns content`);

  const index = JSON.parse(readFileSync(join(root, "recipes/index.json"), "utf8"));
  const ids = index.recipes.map((r) => r.id);
  ok(ids.length === 6, `recipes/index.json lists 6 recipes`);
  for (const archetype of ["flagship", "industrial-3d", "ecommerce", "saas", "portfolio"]) {
    const r = JSON.parse(textOf(await call("recommend_stack", { archetype, commerce: archetype === "ecommerce" })));
    ok(r.npm_install?.startsWith("npm i") && r.recipes.every((x) => ids.includes(x)) && PRESETS[r.preset] && r.mcp_servers.length >= 3 && r.forbidden.length >= 5 && r.device_tiers.low,
      `recommend_stack ${archetype} -> ${r.preset}, ${r.recipes.length} recipes`);
  }
  ok((await call("recommend_stack", { archetype: "spaceship" })).error?.code === -32602, "recommend_stack rejects an unknown archetype");

  const listed = JSON.parse(textOf(await call("get_recipe", { id: "list" })));
  ok(listed.recipes.length === 6, "get_recipe list returns the index");
  for (const r of index.recipes) {
    const src = textOf(await call("get_recipe", { id: r.id }));
    ok(src.includes(readFileSync(join(root, r.file), "utf8").trim().slice(0, 400)) && src.length > 1500, `get_recipe ${r.id} returns the real file`);
  }
  ok((await call("get_recipe", { id: "nope" })).error?.code === -32602, "get_recipe rejects an unknown id");

  for (const preset of Object.keys(PRESETS)) {
    const c = JSON.parse(textOf(await call("get_cinematography", { preset })));
    const fov = c.camera?.fov;
    ok(fov >= CAMERA.product_fov[0] && fov <= CAMERA.product_fov[1] && fov !== 75 && c.camera.dpr_cap <= 1.5 && c.banlist.length >= 5, `get_cinematography ${preset} (FOV ${fov}, DPR cap ${c.camera.dpr_cap})`);
  }

  const lintRes = await call("lint_architecture", { files: BROKEN, requireDesignTokens: true });
  const parsed = JSON.parse(lintRes.result.content[1].text);
  const fired = new Set(parsed.errors.map((e) => e.rule));
  for (const rule of EXPECTED) ok(fired.has(rule), `lint_architecture catches ${rule}`, textOf(lintRes));
  ok(lintRes.result.isError === true && /^ERRORS/m.test(textOf(lintRes)) && /:\d+ \[/.test(textOf(lintRes)), "lint_architecture reports line-numbered ERRORS");
  const single = await call("lint_architecture", { filename: "middleware.ts", content: BROKEN[0].content });
  ok(textOf(single).includes("middleware.ts:1 [next16-middleware]"), "lint_architecture single-file form works");

  const res = await rpc("resources/read", { uri: "webarchitect://cinematography" });
  ok(res.result?.contents?.[0]?.text?.includes("luxury-obsidian"), "resources/read webarchitect://cinematography");
} catch (e) {
  ok(false, "MCP session", e.message);
} finally {
  server.kill();
}

// ---------- 3. PostToolUse hook on real files ----------
console.log("3. Hook: hooks/scripts/lint-future-web.mjs");
const hook = join(root, "hooks/scripts/lint-future-web.mjs");
const dir = mkdtempSync(join(tmpdir(), "wa-verify-"));
try {
  writeFileSync(join(dir, "DESIGN.md"), "---\nname: test\n---\n"); // tokens required -> raw hex is an error
  const hookFired = new Set();
  for (const f of BROKEN) {
    const p = join(dir, f.filename);
    spawnSync(process.execPath, ["-e", `require("fs").mkdirSync(${JSON.stringify(dirname(p))},{recursive:true})`]);
    writeFileSync(p, f.content);
    const r = spawnSync(process.execPath, [hook], { input: "﻿" + JSON.stringify({ tool_name: "Write", tool_input: { file_path: p } }), encoding: "utf8" });
    ok(r.status === 2, `hook blocks ${f.filename} (exit ${r.status}, BOM-prefixed stdin)`, r.stderr.trim());
    for (const rule of RULES) if (r.stderr.includes(`[${rule}]`)) hookFired.add(rule);
  }
  for (const rule of EXPECTED) ok(hookFired.has(rule), `hook catches ${rule}`);
  const clean = join(dir, "Clean.tsx");
  writeFileSync(clean, "export default function Clean() {\n  return <p>Hello</p>;\n}\n");
  const rc = spawnSync(process.execPath, [hook], { input: JSON.stringify({ tool_input: { file_path: clean } }), encoding: "utf8" });
  ok(rc.status === 0, "hook passes a clean file (exit 0)");
  const other = spawnSync(process.execPath, [hook], { input: JSON.stringify({ tool_input: { file_path: join(dir, "notes.md") } }), encoding: "utf8" });
  ok(other.status === 0, "hook ignores non-code files");
  ok(JSON.parse(readFileSync(join(root, "hooks/hooks.json"), "utf8")).hooks.PostToolUse[0].hooks.some((h) => h.command.includes("lint-future-web.mjs")), "hooks.json wires lint-future-web.mjs on PostToolUse");
} finally {
  rmSync(dir, { recursive: true, force: true });
}

// ---------- 4. clean code + skill/data sync ----------
console.log("4. Dogfood: our own code must be clean");
const dogfood = ["recipes", "site/src", "starters/nextjs-dual-stack/app", "starters/nextjs-dual-stack/components", "starters/nextjs-dual-stack/lib"]
  .filter((d) => existsSync(join(root, d)))
  .flatMap((d) => walk(join(root, d)))
  .filter((f) => /\.(tsx?|css)$/.test(f) && !f.endsWith(".d.ts"))
  .concat(["site/package.json", "starters/nextjs-dual-stack/package.json", "starters/nextjs-dual-stack/proxy.ts"].map((f) => join(root, f)).filter(existsSync));
const dog = lintFiles(dogfood.map((f) => ({ filename: relative(root, f).replace(/\\/g, "/"), content: readFileSync(f, "utf8") })));
ok(dog.errors.length === 0, `lint: ${dog.summary}`, dog.errors.map((e) => `${e.file}:${e.line} [${e.rule}]`).join("\n      "));

const skill = readFileSync(join(root, "skills/visual-cinematography/SKILL.md"), "utf8");
ok(skill.split("\n").length < 160, `visual-cinematography SKILL.md is ${skill.split("\n").length} lines (< 160)`);
for (const [name, p] of Object.entries(PRESETS)) {
  ok(skill.includes(`### ${name}`) && skill.includes(`FOV ${p.camera.fov}`) && skill.includes(p.palette.canvas) && skill.includes(p.palette.accent), `skill matches lib data for ${name}`);
}

// ---------- 5. strict type-check of every recipe ----------
console.log("5. TypeScript: recipes");
const tsc = join(root, "site/node_modules/typescript/bin/tsc");
const link = join(root, "recipes/node_modules");
const typecheck = (modules, project) => {
  rmSync(link, { recursive: true, force: true });
  symlinkSync(modules, link, "junction");
  try { return spawnSync(process.execPath, [tsc, "-p", join(root, "recipes", project)], { encoding: "utf8" }); }
  finally { rmSync(link, { recursive: true, force: true }); }
};
const siteModules = join(root, "site/node_modules"), nextModules = join(root, "starters/nextjs-dual-stack/node_modules");
if (existsSync(tsc) && existsSync(siteModules) && existsSync(nextModules)) {
  const a = typecheck(siteModules, "tsconfig.json");
  ok(a.status === 0, "tsc --strict: 5 React / three recipes", (a.stdout + a.stderr).trim());
  const b = typecheck(nextModules, "tsconfig.next.json");
  ok(b.status === 0, "tsc --strict: next16-markdown-proxy against next 16", (b.stdout + b.stderr).trim());
} else if (requireTypecheck) {
  ok(false, "type-check required but site/ or starter node_modules are missing (run npm ci in both)");
} else {
  console.log("  - skipped: install site/ and starters/nextjs-dual-stack/ deps to type-check (CI runs it with --require-typecheck)");
}

console.log(`\n${failures ? "✗" : "✓"} verify-v4: ${passes} passed, ${failures} failed`);
process.exit(failures ? 1 : 0);
