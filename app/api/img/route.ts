import { isAllowedImage } from "@/lib/image";
import { clientKey, rateLimit } from "@/lib/rateLimit";

const OK_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"]);

/** Proxy für Produktfotos: nur erlaubte Hosts, keine Weiterleitungen, nur Rasterbilder (kein SVG), max. 3 MB. */
export async function GET(req: Request) {
  const rl = rateLimit(clientKey(req, "img"), 240);
  if (!rl.ok) return new Response("rate limit", { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });
  const u = new URL(req.url).searchParams.get("u") ?? "";
  if (!isAllowedImage(u)) return new Response("not allowed", { status: 400 });
  let r: Response;
  try {
    r = await fetch(u, { headers: { "User-Agent": "Zource/0.1 (open data)" }, redirect: "error", signal: AbortSignal.timeout(8000) });
  } catch { return new Response("upstream error", { status: 502 }); }
  const type = (r.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  if (!r.ok || !OK_TYPES.has(type)) return new Response("not found", { status: 404 });
  const buf = await r.arrayBuffer();
  if (buf.byteLength > 3_000_000) return new Response("too large", { status: 413 });
  return new Response(buf, { headers: { "Content-Type": type, "Cache-Control": "public, max-age=86400", "Content-Security-Policy": "default-src 'none'; sandbox", "X-Content-Type-Options": "nosniff" } });
}
