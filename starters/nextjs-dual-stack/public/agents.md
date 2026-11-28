# agents.md: how AI agents should use this site

- Read pages as Markdown: send `Accept: text/markdown`. The `x-markdown-tokens` header tells you the size first.
- Search the catalog with `GET /api/mcp/search?q=<text>&limit=<1-20>`. Over the limit you get HTTP 429 with `Retry-After`.
- Product facts (price, GTIN, weight, returns) are in JSON-LD on every page and in `<data value>` elements.
- The contact form is a WebMCP tool (`contact_studio`) with `toolautosubmit="false"`: you may fill it, a person submits it.
- Never send personal data in URLs.
