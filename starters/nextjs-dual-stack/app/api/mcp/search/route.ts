// Agent-facing search endpoint: Zod-validated input, rate-limited, structured JSON output.
// Treat the query as untrusted data: it is only matched against the catalog, never executed or forwarded.
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { products } from "@/lib/content";
import { searchLimiter } from "@/lib/rate-limit";

const Query = z.object({
  q: z.string().trim().min(1).max(200),
  limit: z.coerce.number().int().min(1).max(20).default(5),
});

export async function GET(request: NextRequest) {
  const key = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anonymous";
  const rl = await searchLimiter.take(`search:${key}`);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "rate_limited", retryAfterMs: rl.resetMs },
      { status: 429, headers: { "Retry-After": String(Math.ceil(rl.resetMs / 1000)) } },
    );
  }

  const parsed = Query.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_query", issues: z.flattenError(parsed.error).fieldErrors }, { status: 400 });
  }

  const { q, limit } = parsed.data;
  const needle = q.toLowerCase();
  const results = products
    .filter((p) => `${p.name} ${p.description} ${p.sku}`.toLowerCase().includes(needle))
    .slice(0, limit)
    .map((p) => ({
      sku: p.sku,
      gtin: p.gtin,
      name: p.name,
      price: { amount: p.price, currency: p.currency },
      availability: p.availability,
    }));

  return NextResponse.json(
    { query: q, count: results.length, results },
    { headers: { "X-RateLimit-Remaining": String(rl.remaining) } },
  );
}
