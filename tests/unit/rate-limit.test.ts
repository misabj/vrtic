import { describe, expect, it } from "vitest";
import { rateLimit, resetRateLimit } from "@/server/rate-limit";

describe("rateLimit", () => {
  it("allows up to the limit within a window", () => {
    const key = `test-${Math.random()}`;
    expect(rateLimit(key, 2, 60_000).ok).toBe(true);
    expect(rateLimit(key, 2, 60_000).ok).toBe(true);
    const blocked = rateLimit(key, 2, 60_000);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterMs).toBeGreaterThan(0);
    resetRateLimit(key);
    expect(rateLimit(key, 2, 60_000).ok).toBe(true);
  });
});
