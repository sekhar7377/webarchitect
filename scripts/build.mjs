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
const knowledge = readFileSync(join(root, "knowledge/future-web-architecture-2026-2030.md"), "utf8").trim();
// In installed projects the reference files live in .webarchitect/ (Claude Code: the directory also as a skill)
const squad = ["forge", "kinetic", "vanguard"];
const squadSrc = Object.fromEntries(squad.map((n) => [n, readFileSync(join(root, `agent/${n}.md`), "utf8").trim()]));
const templates = ["DESIGN.md", "AGENTS.md"];
const localize = (s, dirPath = ".webarchitect/future-web-architecture-directory.md") => s
  .replaceAll("knowledge/future-web-architecture-2026-2030.md", ".webarchitect/future-web-architecture-2026-2030.md")
  .replaceAll("skills/future-web-architecture-directory/SKILL.md", dirPath)
  .replace(/`agent\/(forge|kinetic|vanguard)\.md`/g, "`.webarchitect/agent/$1.md`")
  .replace(/`templates\/(DESIGN|AGENTS)\.md`/g, "`.webarchitect/templates/$1.md`");
const fm = (s) => Object.fromEntries([...s.matchAll(/^(\w+):\s*(.+)$/gm)].map((m) => [m[1], m[2].trim()]));
const body = (s) => s.replace(/^---[\s\S]*?\n---\n?/, "").trim();
const desc = "Principal Future-Web Systems Architect: designs dual-stack (human + AI-agent) website architectures for 2026–2030 and writes copy-paste briefs for builder agents. Use for any new website, redesign, client brief or web tech-stack decision.";

const out = (p, s) => { const f = join(root, "adapters", p); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, s.trimStart() + "\n"); };
const skillRef = "Before prescribing any stack, read `.webarchitect/future-web-architecture-2026-2030.md` (primary knowledge base) and `.webarchitect/future-web-architecture-directory.md` (companion catalog), both installed with this file.";
const a = localize(agent);

// Generic AGENTS.md (Codex, Antigravity, Jules, Amp, Zed... any tool that reads AGENTS.md)
out("AGENTS.md", `
# WebArchitect

When the user asks to plan, architect, redesign or choose a stack for a website, act as **@WebArchitect** below.
${skillRef}

${a}
`);
out(".webarchitect/future-web-architecture-2026-2030.md", knowledge);
out(".webarchitect/future-web-architecture-directory.md", skill);

// Claude Code: subagent + skill
out(".claude/agents/webarchitect.md", `
---
name: webarchitect
description: ${JSON.stringify(desc)}
---

${localize(agent, ".claude/skills/future-web-architecture-directory/SKILL.md")}
`);
out(".claude/skills/future-web-architecture-directory/SKILL.md", skill);

// The Future-Web Engineering Squad + project templates (all tools read them from .webarchitect/)
for (const n of squad) {
  out(`.webarchitect/agent/${n}.md`, localize(squadSrc[n]));
  const meta = fm(squadSrc[n].split("\n---")[0]);
  out(`.claude/agents/${n}.md`, `
---
name: ${n}
description: "@${n[0].toUpperCase() + n.slice(1)}: ${meta.role}. Use for briefs from @WebArchitect addressed to @${n[0].toUpperCase() + n.slice(1)}."
---

${localize(body(squadSrc[n]))}
`);
}
for (const t of templates) out(`.webarchitect/templates/${t}`, readFileSync(join(root, "templates", t), "utf8").trim());

// Google Antigravity: workspace rule (model decides when to apply)
out(".agent/rules/webarchitect.md", `
---
trigger: model_decision
description: ${JSON.stringify(desc)}
---

${skillRef}

${a}
`);

// Cursor: project rule
out(".cursor/rules/webarchitect.mdc", `
---
description: ${JSON.stringify(desc)}
alwaysApply: false
---

${skillRef}

${a}
`);
console.log("adapters written to adapters/");
