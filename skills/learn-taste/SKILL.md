---
name: learn-taste
description: Compounding taste memory. Use whenever the user corrects, rejects or praises a visual or UX choice during a real build (spacing, type, color, motion, layout, copy tone, component choice). Turns the correction into a durable Do/Don't rule in the project's DESIGN.md so every agent applies it from then on.
---

# learn-taste — turn every correction into a rule

Taste compounds when corrections are written down where every agent reads them: the project's `DESIGN.md`.

## When to run
- The user corrects or rejects something visual or UX ("too much glass", "titles feel cramped", "this motion is cheesy", "never use purple gradients").
- The user praises something specific enough to repeat ("this card spacing is perfect").
- `@Vanguard` blocks a build for a design or accessibility reason.

## Steps
1. **Restate the lesson** as one testable rule, in the user's intent, not your wording of the fix.
   - Bad: "Changed padding to 24px."
   - Good: "Cards breathe: never less than `spacing.unit × 6` inner padding on content cards."
2. **Locate the rule's home** in `DESIGN.md`:
   - A token change (color, spacing, radius, motion) → update the value in the YAML `tokens:` block, never in a component.
   - A behavior or composition rule → add it under **§8 Explicit Do / Don't Guardrails** (create the section if missing).
3. **Write it in the house format:**
   ```markdown
   - **DO:** <rule> — *why:* <the user's reason> (<date>)
   - **DON'T:** <rule> — *why:* <the user's reason> (<date>)
   ```
4. **Check the guardrails before saving:**
   - Reference tokens by name (`accent_brand`, `spacing.unit`); **never write raw hex values** (`#xxxxxx`) into rules or components.
   - The rule must keep **WCAG AA**: 4.5:1 for normal text, 3:1 for large text and UI. If the user's preference would break it, write the closest compliant rule and say why.
   - Merge with an existing rule instead of adding a near-duplicate; if a new rule contradicts an old one, replace the old one and note it.
5. **Apply it now** to the current change, then validate: `npx @google/design.md lint DESIGN.md` (the plugin's PostToolUse hook also checks DESIGN.md for YAML errors and raw hex leaks).
6. **Report in one line:** "Logged to DESIGN.md: DON'T stack glass cards over photos (contrast)."

## Never
- Log one-off content edits (a typo, a single headline) as design rules.
- Store personal data, client secrets or credentials in `DESIGN.md`.
- Edit `DESIGN.md` rules silently; always tell the user what was added.
