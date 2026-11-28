import "server-only";

/**
 * Rate limit por chave (ex.: conta no login) — janela fixa em memória.
 * Adequado para demo/single-instance; em produção distribuída, trocar por
 * Redis/Upstash mantendo esta mesma assinatura (ver DECISOES.md).
 */
export interface RateLimitOptions {
  readonly limit: number;
  readonly windowMs: number;
}

export interface RateLimitResult {
  readonly allowed: boolean;
  readonly retryAfterSeconds: number;
}

interface Bucket {
  count: number;
  resetAt: number;
}

const MAX_BUCKETS = 10_000;
const buckets = new Map<string, Bucket>();

function pruneExpiredBuckets(now: number): void {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export function rateLimit(key: string, options: RateLimitOptions): RateLimitResult {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (bucket && bucket.resetAt > now) {
    if (bucket.count >= options.limit) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
      };
    }

    bucket.count += 1;
    return { allowed: true, retryAfterSeconds: 0 };
  }

  pruneExpiredBuckets(now);
  if (buckets.size >= MAX_BUCKETS) {
    let earliestResetAt = Number.POSITIVE_INFINITY;
    for (const activeBucket of buckets.values()) {
      earliestResetAt = Math.min(earliestResetAt, activeBucket.resetAt);
    }
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((earliestResetAt - now) / 1000)),
    };
  }

  buckets.set(key, { count: 1, resetAt: now + options.windowMs });
  return { allowed: true, retryAfterSeconds: 0 };
}

/** Apenas para testes: limpa o estado em memória. */
export function resetRateLimits(): void {
  buckets.clear();
}
