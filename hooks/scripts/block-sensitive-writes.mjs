#!/usr/bin/env node
// PreToolUse (Write|Edit|MultiEdit): refuse writes to files that usually hold secrets.
// Blocks: .env, .env.* (except .env.example / .env.sample / .env.template), *.pem, *.key, id_rsa*, credentials*.json
// Exit 2 + stderr = Claude Code blocks the tool call and shows the reason to the model. Exit 0 = allow.
// Never crashes a session: unreadable input is allowed through.
import { basename } from "node:path";

const SAFE_ENV = /^\.env\.(example|sample|template)$/i;
const RULES = [
  [/^\.env$/i, "environment file (.env)"],
  [/^\.env\..+$/i, "environment file (.env.*)"],
  [/\.pem$/i, "PEM certificate / private key"],
  [/\.key$/i, "private key file"],
  [/^id_rsa/i, "SSH private key"],
  [/^credentials.*\.json$/i, "credentials JSON"],
];

let raw = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  let input;
  try { input = JSON.parse(raw.replace(/^﻿/, "").trim() || "{}"); } catch { process.exit(0); }
  const ti = input.tool_input || {};
  const paths = [ti.file_path, ti.path, ti.notebook_path].filter((p) => typeof p === "string" && p);
  for (const p of paths) {
    const name = basename(p.replace(/\\/g, "/"));
    if (SAFE_ENV.test(name)) continue;
    const hit = RULES.find(([re]) => re.test(name));
    if (hit) {
      process.stderr.write(
        `Blocked by web-architect guardrail: "${name}" looks like a ${hit[1]}. ` +
        `Agents must not create or edit secret files. Put placeholders in .env.example and ask the user to fill real values themselves.\n`
      );
      process.exit(2);
    }
  }
  process.exit(0);
});
