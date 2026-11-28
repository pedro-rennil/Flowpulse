import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { rateLimit, resetRateLimits } from "@/lib/core/rate-limit";

describe("rateLimit", () => {
  beforeEach(() => {
    resetRateLimits();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    resetRateLimits();
  });

  it("permite até o limite configurado", () => {
    const options = { limit: 3, windowMs: 60_000 };

    expect(rateLimit("login:1.1.1.1", options).allowed).toBe(true);
    expect(rateLimit("login:1.1.1.1", options).allowed).toBe(true);
    expect(rateLimit("login:1.1.1.1", options).allowed).toBe(true);

    const blocked = rateLimit("login:1.1.1.1", options);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("isola chaves diferentes (um IP não afeta outro)", () => {
    const options = { limit: 1, windowMs: 60_000 };

    expect(rateLimit("login:1.1.1.1", options).allowed).toBe(true);
    expect(rateLimit("login:2.2.2.2", options).allowed).toBe(true);
    expect(rateLimit("login:1.1.1.1", options).allowed).toBe(false);
  });

  it("libera a chave depois da janela", () => {
    const options = { limit: 1, windowMs: 1_000 };

    expect(rateLimit("login:1.1.1.1", options).allowed).toBe(true);
    expect(rateLimit("login:1.1.1.1", options).allowed).toBe(false);

    vi.advanceTimersByTime(1_001);
    expect(rateLimit("login:1.1.1.1", options).allowed).toBe(true);
  });

  it("recusa chaves novas quando o limite de buckets é atingido", () => {
    const options = { limit: 1, windowMs: 60_000 };
    for (let index = 0; index < 10_000; index += 1) {
      expect(rateLimit(`login:${index}`, options).allowed).toBe(true);
    }

    const overflow = rateLimit("login:overflow", options);
    expect(overflow.allowed).toBe(false);
    expect(overflow.retryAfterSeconds).toBeGreaterThan(0);
  });
});
