// Next.js 16 Proxy (the renamed `middleware.ts`). Runs on the Node.js runtime by default;
// do NOT export `runtime` here (Next.js throws if you do).
//
// Scope: coarse routing and header negotiation ONLY. Real authentication and authorization live in
// the data access layer, Server Actions and Route Handlers: a matcher change can silently skip a route,
// so never rely on Proxy as the only security check.
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { estimateTokens, markdownFor } from "./lib/content";

function wantsMarkdown(accept: string | null): boolean {
  if (!accept) return false;
  // Honour explicit preference: text/markdown listed with q > 0, before or instead of text/html.
  const parts = accept.split(",").map((p) => p.trim().toLowerCase());
  const md = parts.find((p) => p.startsWith("text/markdown"));
  if (!md) return false;
  const q = /;\s*q=([0-9.]+)/.exec(md);
  return !q || Number(q[1]) > 0;
}

export function proxy(request: NextRequest, event: NextFetchEvent) {
  const { pathname } = request.nextUrl;

  if (request.method === "GET" && wantsMarkdown(request.headers.get("accept"))) {
    const md = markdownFor(pathname);
    if (md !== null) {
      // Background work (e.g. analytics on agent traffic) must not delay the response.
      event.waitUntil(Promise.resolve());
      return new NextResponse(md, {
        status: 200,
        headers: {
          "Content-Type": "text/markdown; charset=utf-8",
          Vary: "Accept",
          "x-markdown-tokens": String(estimateTokens(md)),
          "Cache-Control": "public, max-age=0, must-revalidate",
        },
      });
    }
  }

  const res = NextResponse.next();
  // HTML and Markdown share URLs, so caches must key on Accept.
  res.headers.set("Vary", "Accept");
  return res;
}

export const config = {
  // Skip static assets, images, API routes and well-known files.
  matcher: ["/((?!_next/static|_next/image|api|\\.well-known|favicon.ico|robots.txt|llms.txt|agents.md).*)"],
};
