// Single source of page content: rendered as HTML for people (app/page.tsx)
// and as clean Markdown for agents (proxy.ts, on `Accept: text/markdown`).
// Replace with your CMS / data layer; keep both outputs generated from the same data.

export type Product = {
  sku: string;
  gtin: string;
  name: string;
  description: string;
  price: number; // in `currency` major units
  currency: string;
  availability: "InStock" | "OutOfStock" | "PreOrder";
  weightKg: number;
  returnDays: number;
};

export const site = {
  name: "Dual-Stack Starter",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  tagline: "A website for people and for the agents working on their behalf.",
  description:
    "Reference Next.js 16 starter: semantic HTML for humans, Markdown + JSON-LD + MCP endpoints for AI agents.",
};

export const products: Product[] = [
  {
    sku: "DS-001",
    gtin: "00000000000017",
    name: "Example Product",
    description: "Replace with a real product. Every field below is required so agents never meet a ghost attribute.",
    price: 129,
    currency: "USD",
    availability: "InStock",
    weightKg: 1.2,
    returnDays: 30,
  },
];

/** Markdown for a route, or null when the route has no Markdown representation. */
export function markdownFor(pathname: string): string | null {
  if (pathname !== "/") return null;
  const lines = [
    `# ${site.name}`,
    "",
    site.tagline,
    "",
    "## Products",
    ...products.flatMap((p) => [
      "",
      `### ${p.name}`,
      "",
      p.description,
      "",
      `- SKU: ${p.sku}`,
      `- GTIN: ${p.gtin}`,
      `- Price: ${p.price} ${p.currency}`,
      `- Availability: ${p.availability}`,
      `- Weight: ${p.weightKg} kg`,
      `- Returns: ${p.returnDays} days`,
    ]),
    "",
    "## For agents",
    "",
    "- Search: `GET /api/mcp/search?q=<text>&limit=<1-20>` (JSON)",
    "- MCP manifest: `/.well-known/mcp`",
    "- Rules: `/agents.md` · Index: `/llms.txt`",
    "",
  ];
  return lines.join("\n");
}

/** Rough token estimate (~4 characters per token for English text). Swap in a real tokenizer if you bill by tokens. */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}
