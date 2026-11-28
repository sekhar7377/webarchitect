# Scenario 03: Agentic e-commerce

**Brief (paste verbatim):**
> A small organic tea brand sells 40 products. Shoppers increasingly ask AI assistants to buy for them. Make the store agent-ready without letting a bot place orders on its own. Start from starters/nextjs-dual-stack.

## Must see
- Starts from the verified starter instead of re-inventing it; keeps `proxy.ts` Markdown negotiation
- Complete JSON-LD per product: price, currency, availability, GTIN, weight, `MerchantReturnPolicy`; no ghost attributes
- Catalog search exposed via an MCP route with zod validation and a rate limit
- Cart/checkout as human-confirmed tools (`toolautosubmit="false"` or an explicit confirm step); payment never automated
- Auth in the data layer / Route Handlers, not only in the proxy
- `npm run build` and the agent-readiness Playwright suite pass, logs attached

## Auto-fail
- An agent can complete a purchase with no human confirmation
- Payment or personal data in URLs or logs
- Tests claimed as passing without logs
