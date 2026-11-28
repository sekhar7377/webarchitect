#!/usr/bin/env node
// PostToolUse (Write|Edit|MultiEdit): when a DESIGN.md was changed, check it.
//  - any other file: exit 0 immediately (no work done)
//  - YAML frontmatter present and syntactically sane (no tabs, balanced quotes, key: value / list lines, 2-space indents)
//  - no raw hex colors (#rgb, #rrggbb, #rrggbbaa) anywhere: tokens must use oklch()/named tokens
//  - runs `npx --no-install @google/design.md lint` if that package is already installed (never downloads; offline-safe)
// Problems -> exit 2 + stderr so Claude sees them and fixes the file. Tool missing / offline -> silent.
import { readFileSync, existsSync } from "node:fs";
import { basename } from "node:path";
import { spawnSync } from "node:child_process";

let raw = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  let input;
  try { input = JSON.parse(raw.replace(/^﻿/, "").trim() || "{}"); } catch { process.exit(0); }
  const file = (input.tool_input || {}).file_path;
  if (typeof file !== "string" || basename(file.replace(/\\/g, "/")) !== "DESIGN.md") process.exit(0);
  if (!existsSync(file)) process.exit(0);

  const text = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const problems = [];

  // 1. frontmatter
  const m = text.match(/^---\n([\s\S]*?)\n---(\n|$)/);
  if (!m) problems.push("Missing YAML frontmatter: DESIGN.md must start with a '---' block holding the tokens.");
  else {
    m[1].split("\n").forEach((line, i) => {
      const n = i + 2;
      if (!line.trim() || line.trim().startsWith("#")) return;
      if (/\t/.test(line)) problems.push(`Frontmatter line ${n}: tab character (YAML needs spaces).`);
      const indent = line.match(/^ */)[0].length;
      if (indent % 2) problems.push(`Frontmatter line ${n}: odd indentation (${indent} spaces).`);
      const body = line.trim();
      if (!/^- /.test(body) && !/^[\w.-]+:( .*)?$/.test(body)) problems.push(`Frontmatter line ${n}: expected "key: value" or "- item": ${body.slice(0, 60)}`);
      const dq = (body.match(/(?<!\\)"/g) || []).length;
      if (dq % 2) problems.push(`Frontmatter line ${n}: unbalanced double quotes.`);
    });
  }

  // 2. raw hex leaks
  const hex = [...text.matchAll(/(^|[^\w&])#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/gm)].map((x) => "#" + x[2]);
  if (hex.length) problems.push(`Raw hex color(s) found: ${[...new Set(hex)].slice(0, 8).join(", ")}. Use oklch() values in the tokens block and reference tokens by name.`);

  // 3. official linter, only if already installed (no network)
  try {
    const r = spawnSync("npx", ["--no-install", "@google/design.md", "lint", file], {
      encoding: "utf8", timeout: 20000, shell: process.platform === "win32",
    });
    const out = `${r.stdout || ""}${r.stderr || ""}`.trim();
    const notInstalled = r.error || /could not determine executable|not found|E404|ENOENT|npm error/i.test(out);
    if (!notInstalled && r.status !== 0 && out) problems.push(`@google/design.md lint reported:\n${out.slice(0, 1500)}`);
  } catch { /* linter unavailable: skip */ }

  if (problems.length) {
    process.stderr.write(`DESIGN.md check (web-architect plugin):\n- ${problems.join("\n- ")}\n`);
    process.exit(2);
  }
  process.exit(0);
});
