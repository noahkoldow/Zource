import { isAllowedImage } from "@/lib/image";

/** Proxy für Produktfotos: nur erlaubte Hosts, nur Bilder, max. 3 MB. Löst CORS für WebGL-Texturen. */
export async function GET(req: Request) {
  const u = new URL(req.url).searchParams.get("u") ?? "";
  if (!isAllowedImage(u)) return new Response("not allowed", { status: 400 });
  const r = await fetch(u, { headers: { "User-Agent": "Zource/0.1 (open data)" } });
  const type = r.headers.get("content-type") ?? "";
  if (!r.ok || !type.startsWith("image/")) return new Response("not found", { status: 404 });
  const buf = await r.arrayBuffer();
  if (buf.byteLength > 3_000_000) return new Response("too large", { status: 413 });
  return new Response(buf, { headers: { "Content-Type": type, "Cache-Control": "public, max-age=86400" } });
}
