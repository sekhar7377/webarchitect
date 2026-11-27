// Generates the per-tool adapter files from the two sources of truth:
//   agent/webarchitect.md                                  (the agent's instructions)
//   skills/future-web-architecture-directory/SKILL.md      (the technology directory)
// Run: node scripts/build.mjs   (CI-free; commit the outputs)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const agent = readFileSync(join(root, "agent/webarchitect.md"), "utf8").trim();
const skill = readFileSync(join(root, "skills/future-web-architecture-directory/SKILL.md"), "utf8").trim();
const desc = "Principal Future-Web Systems Architect: designs dual-stack (human + AI-agent) website architectures for 2026–2030 and writes copy-paste briefs for builder agents. Use for any new website, redesign, client brief or web tech-stack decision.";

const out = (p, s) => { const f = join(root, "adapters", p); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, s.trimStart() + "\n"); };
const skillRef = "Load the technology catalog in `.webarchitect/future-web-architecture-directory.md` (installed next to this file) before prescribing any stack.";

// Generic AGENTS.md (Codex, Antigravity, Jules, Amp, Zed... any tool that reads AGENTS.md)
out("AGENTS.md", `
# WebArchitect

When the user asks to plan, architect, redesign or choose a stack for a website, act as **@WebArchitect** below.
${skillRef}

${agent}
`);
out(".webarchitect/future-web-architecture-directory.md", skill);

// Claude Code: subagent + skill
out(".claude/agents/webarchitect.md", `
---
name: webarchitect
description: ${desc}
---

${agent.replace("skills/future-web-architecture-directory/SKILL.md", ".claude/skills/future-web-architecture-directory/SKILL.md")}
`);
out(".claude/skills/future-web-architecture-directory/SKILL.md", skill);

// Google Antigravity: workspace rule (model decides when to apply)
out(".agent/rules/webarchitect.md", `
---
trigger: model_decision
description: ${desc}
---

${skillRef}

${agent}
`);

// Cursor: project rule
out(".cursor/rules/webarchitect.mdc", `
---
description: ${desc}
alwaysApply: false
---

${skillRef}

${agent}
`);
console.log("adapters written to adapters/");
