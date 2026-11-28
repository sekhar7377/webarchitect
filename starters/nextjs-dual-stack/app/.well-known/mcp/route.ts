// MCP discovery manifest ("server card"). The format is still being standardized; keep the shape below
// close to the current MCP server-card proposal and re-check it against the spec before launch.
import { NextResponse } from "next/server";
import { site } from "@/lib/content";

// No `dynamic` export: with `cacheComponents: true` (Next 16.4 default) a GET handler that reads no request data is prerendered automatically.

export function GET() {
  return NextResponse.json({
    name: site.name,
    description: site.description,
    version: "1.0.0",
    documentation: `${site.url}/llms.txt`,
    agentRules: `${site.url}/agents.md`,
    tools: [
      {
        name: "search_catalog",
        description: "Search the product catalog. Returns SKU, GTIN, name, price and availability.",
        endpoint: `${site.url}/api/mcp/search`,
        method: "GET",
        inputSchema: {
          type: "object",
          properties: {
            q: { type: "string", minLength: 1, maxLength: 200, description: "Search text" },
            limit: { type: "integer", minimum: 1, maximum: 20, default: 5 },
          },
          required: ["q"],
        },
        annotations: { readOnlyHint: true },
      },
    ],
  });
}
