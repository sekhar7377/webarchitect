#!/usr/bin/env node
// Repo validation used locally and in CI: JSON, hook syntax, YAML frontmatter, secret scan.
// Needs the `yaml` package (CI installs it with `npm install --no-save yaml@2`).
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { parse: parseYaml } = require("yaml");

const files = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], { encoding: "utf8" })
  .split("\n").filter(Boolean).filter((f) => !f.includes("node_modules/") && !f.includes("/.next/"));
const errors = [];
const read = (f) => readFileSync(f, "utf8").replace(/^﻿/, "");

// 1. Every JSON file parses (includes .mcp.json, plugin.json, marketplace.json, hooks.json).
for (const f of files.filter((f) => f.endsWith(".json"))) {
  if (f.endsWith("tsconfig.json")) continue; // tsconfig allows comments
  try { JSON.parse(read(f)); } catch (e) { errors.push(`JSON  ${f}: ${e.message}`); }
}

// 2. Hook scripts are valid JavaScript.
for (const f of files.filter((f) => f.startsWith("hooks/") && f.endsWith(".mjs"))) {
  try { execFileSync(process.execPath, ["--check", f], { stdio: "pipe" }); }
  catch (e) { errors.push(`HOOK  ${f}: ${String(e.stderr || e.message).trim()}`); }
}

// 3. YAML frontmatter parses and has the fields each kind needs.
const fm = files.filter((f) =>
  /^agents\/[^/]+\.md$/.test(f) || /^skills\/[^/]+\/SKILL\.md$/.test(f) ||
  /^commands\/[^/]+\.md$/.test(f) || f === "templates/DESIGN.md");
for (const f of fm) {
  const m = read(f).match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) { errors.push(`YAML  ${f}: missing frontmatter`); continue; }
  let data;
  try { data = parseYaml(m[1]); } catch (e) { errors.push(`YAML  ${f}: ${e.message}`); continue; }
  const need = f.startsWith("templates/") ? ["name", "tokens"] : f.startsWith("commands/") ? ["description"] : ["name", "description"];
  for (const k of need) if (!data?.[k]) errors.push(`YAML  ${f}: missing "${k}"`);
}

// 4. Secret scan over every tracked text file.
const patterns = [
  ["private key", /-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/],
  ["Anthropic key", /sk-ant-[A-Za-z0-9_-]{20,}/],
  ["OpenAI key", /sk-(?:proj-)?[A-Za-z0-9]{32,}/],
  ["GitHub token", /gh[pousr]_[A-Za-z0-9]{36,}/],
  ["Google API key", /AIza[0-9A-Za-z_-]{35}/],
  ["AWS access key", /AKIA[0-9A-Z]{16}/],
  ["Slack token", /xox[baprs]-[A-Za-z0-9-]{10,}/],
  ["Stripe live key", /sk_live_[A-Za-z0-9]{20,}/],
  ["generic secret assignment", /(?:api[_-]?key|secret|password|token)\s*[:=]\s*["'][A-Za-z0-9/+_-]{24,}["']/i],
];
const binary = /\.(png|jpe?g|gif|webp|ico|woff2?|ttf|otf|mp4|webm|pdf|zip)$/i;
for (const f of files) {
  if (binary.test(f) || f.endsWith("package-lock.json") || f === "scripts/validate.mjs") continue;
  let text;
  try { text = read(f); } catch { continue; }
  for (const [name, re] of patterns) if (re.test(text)) errors.push(`SECRET ${f}: looks like a ${name}`);
  if (/(^|\/)\.env(\.|$)/.test(f) && !/\.env\.(example|sample|template)$/.test(f)) errors.push(`SECRET ${f}: .env file is tracked`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  console.error(`\n✖ ${errors.length} problem(s)`);
  process.exit(1);
}
console.log(`✓ validate: ${files.length} files, ${fm.length} frontmatter blocks, JSON + hooks + secrets clean`);
