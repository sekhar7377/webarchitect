// Recipe: Next.js 16 Markdown proxy (save as `proxy.ts` in the project root or `src/`)
// Serves clean Markdown to AI agents that send `Accept: text/markdown`, and normal HTML to people.
//
// Verified against Next.js 16.4.6 docs (node_modules/next/dist/docs/):
//   - `middleware.ts` is deprecated; the file is `proxy.ts` and the export is `proxy`.
//   - The proxy runs on the Node.js runtime. Do NOT export a runtime setting from this file: it throws.
//   - `config.matcher` must be static constants (read at build time).
// Security: the proxy is for routing and negotiation only. Enforce auth again in the data layer,
// Server Actions and Route Handlers.
import { NextResponse, type NextRequest } from "next/server";

/**
 * Markdown for each public route. Generate it from the same content source that renders the HTML
 * (CMS, MDX, database) so people and agents always read the same facts.
 */
export const markdownRoutes: Record<string, () => string | Promise<string>> = {
  "/": () => [
    "# Home",
    "",
    "> One-paragraph summary of what this site offers and who it is for.",
    "",
    "## Links",
    "- [Products](/products): catalog with prices and availability",
    "- [Contact](/contact): human-confirmed enquiry form",
  ].join("\n"),
};

/** Parses an Accept header and returns true when text/markdown is acceptable and preferred over HTML. */
export function wantsMarkdown(accept: string | null): boolean {
  if (!accept) return false;
  let md = -1, html = -1;
  for (const part of accept.split(",")) {
    const [type, ...params] = part.trim().toLowerCase().split(";");
    const qParam = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
    const q = qParam ? Number.parseFloat(qParam.slice(2)) : 1;
    if (Number.isNaN(q) || q <= 0) continue;
    if (type === "text/markdown") md = Math.max(md, q);
    if (type === "text/html") html = Math.max(html, q);
  }
  return md > 0 && md >= html;
}

/**
 * Token estimate for `x-markdown-tokens`. Words are split into ~4-character pieces and every
 * punctuation mark or symbol counts as its own token, which tracks BPE tokenizers (cl100k-style)
 * far better than characters / 4 on Markdown, where links, lists and code are symbol-heavy.
 */
export function estimateTokens(text: string): number {
  let tokens = 0;
  for (const match of text.matchAll(/[A-Za-z0-9]+|[^\sA-Za-z0-9]/g)) {
    const piece = match[0];
    tokens += /^[A-Za-z0-9]+$/.test(piece) ? Math.max(1, Math.ceil(piece.length / 4)) : 1;
  }
  return tokens;
}

export async function proxy(request: NextRequest) {
  const route = markdownRoutes[request.nextUrl.pathname];
  if (route && wantsMarkdown(request.headers.get("accept"))) {
    const body = await route();
    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        Vary: "Accept",
        "x-markdown-tokens": String(estimateTokens(body)),
        "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=86400",
      },
    });
  }
  // HTML responses must also vary on Accept, or a CDN can serve Markdown to browsers (cache poisoning).
  const response = NextResponse.next();
  response.headers.set("Vary", "Accept");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|api|\\.well-known|favicon.ico|robots.txt|llms.txt|agents.md).*)"],
};
