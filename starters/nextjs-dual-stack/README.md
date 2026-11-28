# nextjs-dual-stack: WebArchitect reference starter

A verified **Next.js 16.4.6** site that serves people and AI agents from the same data.
Built and tested; a clean `npm run build` plus `npm run test:e2e` is the bar for any change.

| For people | For agents |
|---|---|
| Semantic HTML: header, nav, main, `<search>`, footer | `Accept: text/markdown` returns Markdown (`Vary: Accept`, `x-markdown-tokens`) via `proxy.ts` |
| Progressive hero: WebGPU, then WebGL 2, then SVG poster | Schema.org JSON-LD (Product, Offer, return policy, GTIN, weight) plus `<data value>` |
| Accessible contact form | The same form is a declarative WebMCP tool (`toolautosubmit="false"`, a person presses Send) |
| | `/.well-known/mcp` manifest, `/api/mcp/search` (zod validated, rate limited) |
| | `robots.txt` Content Signals, `/llms.txt`, `/agents.md` |

## Run it

```bash
npm install
npm run dev            # http://localhost:3000
npm run build          # production build (must pass)
npx playwright install chromium
npm run test:e2e       # agent-readiness contract, desktop 1440 + Pixel 7
```

## Next.js 16 facts this starter depends on (checked in `node_modules/next/dist/docs/`)
- `proxy.ts` replaces `middleware.ts`, runs on Node.js by default; exporting `runtime` from it throws.
- `cacheComponents: true` is on, so route segment config like `export const dynamic` is rejected.
- `AGENTS.md` keeps the `nextjs-agent-rules` block that `next dev` writes; don't delete it.

## Before launch
- Set `NEXT_PUBLIC_SITE_URL`, replace `lib/content.ts` with real data, set real Content Signals in `public/robots.txt`.
- Swap `MemoryRateLimiter` for a shared store (Redis, Upstash) if you run more than one instance.
- WebMCP attributes and the MCP manifest shape are drafts: re-check them against the current spec.
- Wire the contact form to a Server Action that validates input on the server.
