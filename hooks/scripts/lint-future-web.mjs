#!/usr/bin/env node
// PostToolUse (Write|Edit|MultiEdit): lint .ts / .tsx / .js / .jsx / .css / package.json files with the same
// deterministic rules as the `lint_architecture` MCP tool (lib/lint-rules.mjs). Zero dependencies.
//  - other files, missing files or unreadable input: exit 0 immediately (never blocks unrelated work)
//  - errors: exit 2 + line-numbered diagnostics on stderr, so Claude sees them and fixes the file
//  - warnings only: exit 0 (stderr note for the transcript)
// Raw hex colours become errors when a DESIGN.md exists in the file's folder or any parent (tokens required).
import { readFileSync, existsSync } from "node:fs";
import { dirname, join, basename } from "node:path";
import { lintFile } from "../../lib/lint-rules.mjs";

const EXT = /\.(ts|tsx|js|jsx|css)$/i;

function hasDesignTokens(file) {
  let dir = dirname(file);
  for (let i = 0; i < 8; i++) {
    if (existsSync(join(dir, "DESIGN.md"))) return true;
    const up = dirname(dir);
    if (up === dir) break;
    dir = up;
  }
  return false;
}

let raw = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  let input;
  try { input = JSON.parse(raw.replace(/^﻿/, "").trim() || "{}"); } catch { process.exit(0); }
  const file = (input.tool_input || {}).file_path;
  if (typeof file !== "string") process.exit(0);
  const name = basename(file.replace(/\\/g, "/"));
  if (/\.d\.ts$/.test(name) || !(EXT.test(name) || name === "package.json")) process.exit(0);
  if (/[\\/](node_modules|dist|\.next)[\\/]/.test(file) || !existsSync(file)) process.exit(0);

  const content = readFileSync(file, "utf8").replace(/^﻿/, "");
  const { errors, warnings } = lintFile(file, content, { requireDesignTokens: hasDesignTokens(file) });
  const fmt = (x) => `  ${name}:${x.line} [${x.rule}] ${x.message}`;

  if (errors.length) {
    const lines = ["WebArchitect future-web lint: fix these before continuing.", "ERRORS", ...errors.map(fmt)];
    if (warnings.length) lines.push("WARNINGS", ...warnings.map(fmt));
    process.stderr.write(lines.join("\n") + "\n");
    process.exit(2);
  }
  if (warnings.length) process.stderr.write(["WebArchitect future-web lint warnings:", ...warnings.map(fmt)].join("\n") + "\n");
  process.exit(0);
});
