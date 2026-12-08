import type { NextRequest } from "next/server";

/**
 * Create a lightweight in-memory per-IP rate limiter for API routes.
 */
export function createIpRateLimiter(windowMs: number, maxAttempts: number) {
  const attempts = new Map<string, { count: number; resetAt: number }>();

  return function isRateLimited(key: string): boolean {
    const now = Date.now();
    const entry = attempts.get(key);

    if (!entry || entry.resetAt <= now) {
      attempts.set(key, { count: 1, resetAt: now + windowMs });
      if (attempts.size > 500) {
        for (const [candidate, value] of attempts) {
          if (value.resetAt <= now) attempts.delete(candidate);
        }
      }
      return false;
    }

    entry.count += 1;
    return entry.count > maxAttempts;
  };
}

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}
