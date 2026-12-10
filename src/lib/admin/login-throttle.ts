import { createHash } from "node:crypto";

import { createSupabaseServiceClient } from "@/lib/supabase-server";

/**
 * Login throttling for the admin sign-in Server Action.
 *
 * Two independent buckets are tracked:
 *   * account — 5 failed attempts per email in 15 minutes.
 *   * network — 25 failed attempts per IP in 15 minutes.
 *
 * Raw email addresses and IPs are never stored: both are hashed with SHA-256
 * before they become a throttle key. When Supabase's service role key is
 * configured the counters live in `public.login_attempts`, which works across
 * serverless instances. A bounded in-memory map remains as a safe fallback so
 * local development and unconfigured deployments are still protected.
 */

export const LOGIN_WINDOW_SECONDS = 15 * 60;
const MAX_ACCOUNT_ATTEMPTS = 5;
const MAX_NETWORK_ATTEMPTS = 25;
const MEMORY_LIMIT = 1000;

interface Bucket {
  count: number;
  resetAt: number;
}

interface ThrottleResult {
  limited: boolean;
  retryAfterSeconds?: number;
}

const memory = new Map<string, Bucket>();

function hash(value: string): string {
  return createHash("sha256").update(value).digest("hex").slice(0, 40);
}

function keysFor(ip: string, email: string) {
  const network = `ip:${hash(ip || "unknown")}`;
  const account = email ? `acct:${hash(email.trim().toLowerCase())}` : null;
  return { network, account };
}

function memoryBucket(key: string): Bucket | null {
  const bucket = memory.get(key);
  if (!bucket) return null;
  if (bucket.resetAt <= Date.now()) {
    memory.delete(key);
    return null;
  }
  return bucket;
}

function memoryLimited(key: string, max: number): ThrottleResult {
  const bucket = memoryBucket(key);
  if (!bucket || bucket.count < max) return { limited: false };
  return {
    limited: true,
    retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - Date.now()) / 1000)),
  };
}

function memoryRecord(key: string) {
  const now = Date.now();
  const bucket = memoryBucket(key);

  if (!bucket) {
    memory.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_SECONDS * 1000 });
  } else {
    bucket.count += 1;
  }

  if (memory.size > MEMORY_LIMIT) {
    for (const [candidate, value] of memory) {
      if (value.resetAt <= now) memory.delete(candidate);
    }
    // If a flood still fills the map, drop the oldest insertion.
    while (memory.size > MEMORY_LIMIT) {
      const oldest = memory.keys().next().value;
      if (oldest === undefined) break;
      memory.delete(oldest);
    }
  }
}

interface PersistedBucket {
  key: string;
  attempts: number;
  reset_at: string;
}

async function readPersisted(keys: string[]) {
  const client = createSupabaseServiceClient();
  if (!client) return null;

  try {
    const { data, error } = await client
      .from("login_attempts")
      .select("key, attempts, reset_at")
      .in("key", keys);

    if (error) return null;
    return (data ?? []) as PersistedBucket[];
  } catch {
    return null;
  }
}

function persistedLimited(
  rows: PersistedBucket[],
  key: string,
  max: number,
): ThrottleResult {
  const row = rows.find((candidate) => candidate.key === key);
  if (!row) return { limited: false };
  const resetAt = new Date(row.reset_at).getTime();
  if (!Number.isFinite(resetAt) || resetAt <= Date.now()) {
    return { limited: false };
  }
  if (row.attempts < max) return { limited: false };
  return {
    limited: true,
    retryAfterSeconds: Math.max(1, Math.ceil((resetAt - Date.now()) / 1000)),
  };
}

export async function checkLoginThrottle(
  ip: string,
  email = "",
): Promise<ThrottleResult> {
  const keys = keysFor(ip, email);
  const persisted = await readPersisted(
    [keys.network, keys.account].filter((key): key is string => Boolean(key)),
  );

  const candidates: ThrottleResult[] = [];

  if (persisted) {
    candidates.push(
      persistedLimited(persisted, keys.network, MAX_NETWORK_ATTEMPTS),
    );
    if (keys.account) {
      candidates.push(
        persistedLimited(persisted, keys.account, MAX_ACCOUNT_ATTEMPTS),
      );
    }
  }

  candidates.push(memoryLimited(keys.network, MAX_NETWORK_ATTEMPTS));
  if (keys.account) {
    candidates.push(memoryLimited(keys.account, MAX_ACCOUNT_ATTEMPTS));
  }

  const limited = candidates
    .filter((candidate) => candidate.limited)
    .sort(
      (left, right) =>
        (right.retryAfterSeconds ?? 0) - (left.retryAfterSeconds ?? 0),
    );

  return limited[0] ?? { limited: false };
}

export async function recordLoginFailure(ip: string, email = "") {
  const keys = keysFor(ip, email);
  const client = createSupabaseServiceClient();

  if (client) {
    const results = await Promise.allSettled([
      client.rpc("register_login_failure", {
        p_key: keys.network,
        p_window_seconds: LOGIN_WINDOW_SECONDS,
      }),
      ...(keys.account
        ? [
            client.rpc("register_login_failure", {
              p_key: keys.account,
              p_window_seconds: LOGIN_WINDOW_SECONDS,
            }),
          ]
        : []),
    ]);

    const failed = results.some(
      (result) =>
        result.status === "rejected" ||
        Boolean(
          (result as PromiseFulfilledResult<{ error?: unknown }>).value?.error,
        ),
    );

    // Opportunistically remove expired counters so the table stays small.
    if (Math.random() < 0.05) {
      void client
        .from("login_attempts")
        .delete()
        .lt("reset_at", new Date().toISOString())
        .then(() => undefined, () => undefined);
    }

    if (!failed) return;
  }

  memoryRecord(keys.network);
  if (keys.account) memoryRecord(keys.account);
}

export async function clearLoginFailures(ip: string, email: string) {
  const keys = keysFor(ip, email);
  const allKeys = [keys.network, keys.account].filter(
    (key): key is string => Boolean(key),
  );

  for (const key of allKeys) memory.delete(key);

  const client = createSupabaseServiceClient();
  if (!client) return;

  try {
    await client.from("login_attempts").delete().in("key", allKeys);
  } catch {
    // The in-memory buckets were already cleared; a stale DB row expires.
  }
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return "unknown";
  return `${local.slice(0, 2)}***@${domain}`;
}

export function logSecurityEvent(
  event: string,
  details: Record<string, string | number | undefined>,
) {
  console.warn(
    JSON.stringify({
      scope: "admin-auth",
      event,
      at: new Date().toISOString(),
      ...details,
    }),
  );
}
