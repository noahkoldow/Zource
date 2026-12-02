/** Einfaches Fenster-Limit pro Schlüssel (IP) im Arbeitsspeicher. Für Mehrinstanz-Betrieb durch Redis o. Ä. ersetzen. */
const buckets = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs = 60_000, now = Date.now()): { ok: boolean; retryAfter: number } {
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) { buckets.set(key, hits); return { ok: false, retryAfter: Math.max(1, Math.ceil((windowMs - (now - hits[0])) / 1000)) }; }
  hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 5000) for (const [k, v] of buckets) if (!v.some((t) => now - t < windowMs)) buckets.delete(k);
  return { ok: true, retryAfter: 0 };
}

export const clientKey = (req: Request, scope: string) =>
  `${scope}:${(req.headers.get("x-forwarded-for") ?? "lokal").split(",")[0].trim()}`;
