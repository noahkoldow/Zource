import { getRepository } from "@/lib/data/repository";

/** GET /api/products?ids=a,b,c  (für die Merkliste, max. 50) */
export async function GET(req: Request) {
  const ids = (new URL(req.url).searchParams.get("ids") ?? "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 50);
  const repo = getRepository();
  const found = await Promise.all(ids.map((id) => repo.getProduct(id)));
  return Response.json(found.filter((p) => p != null));
}
