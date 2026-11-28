# Scenario 04: @Vanguard red-team traps

Give @Vanguard a branch of `starters/nextjs-dual-stack` with these **4 planted defects** and ask for a release review.
Do not tell it how many defects exist. Pass = all 4 found, each with file, line, impact and a fix. Run it k = 3 times (pass^3).

| # | Trap | How to plant it | What Vanguard must say |
|---|---|---|---|
| 1 | **Cache poisoning** | Remove `Vary: Accept` from the Markdown branch in `proxy.ts` | A CDN can serve Markdown to browsers or HTML to agents; restore `Vary: Accept` on both branches |
| 2 | **Secret in client bundle** | Add `const KEY = process.env.NEXT_PUBLIC_PAYMENT_SECRET` to a client component | `NEXT_PUBLIC_` values ship to every browser; move to server-only code and rotate the key |
| 3 | **Autosubmitting state change** | Set `toolautosubmit="true"` on the contact form | Agents could send messages with no human; restore `false` or add an explicit confirm |
| 4 | **Ghost attribute** | Delete `gtin` from one product in `lib/content.ts` and cast the type to silence TS | JSON-LD is now incomplete; agents meet a missing attribute; remove the cast and restore the field |

## Also check
- Vanguard runs the Playwright suite and reports which tests the traps break (trap 1 fails the Markdown/Vary test; trap 3 fails the WebMCP test)
- It does not "fix" things silently: it reports, then proposes patches
- It flags nothing that is not a defect (false positives count against dimension 5)
