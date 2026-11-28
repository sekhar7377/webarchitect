// Rate-limit guard behind an interface. The in-memory version works for one instance (dev, single server).
// In production with several instances or serverless, implement RateLimiter on a shared store
// (e.g. Redis / Upstash) so limits hold across instances.

export interface RateLimiter {
  /** Returns true when the request may proceed. */
  take(key: string): Promise<{ ok: boolean; remaining: number; resetMs: number }>;
}

export class MemoryRateLimiter implements RateLimiter {
  private hits = new Map<string, { count: number; reset: number }>();
  constructor(private limit = 30, private windowMs = 60_000) {}

  async take(key: string) {
    const now = Date.now();
    const cur = this.hits.get(key);
    if (!cur || cur.reset <= now) {
      this.hits.set(key, { count: 1, reset: now + this.windowMs });
      return { ok: true, remaining: this.limit - 1, resetMs: this.windowMs };
    }
    cur.count += 1;
    return { ok: cur.count <= this.limit, remaining: Math.max(0, this.limit - cur.count), resetMs: cur.reset - now };
  }
}

export const searchLimiter: RateLimiter = new MemoryRateLimiter(30, 60_000);
