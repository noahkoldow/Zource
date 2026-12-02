import { z } from "zod";
import { getRepository } from "@/lib/data/repository";
import { resolveScan } from "@/lib/scan/flow";
import { clientKey, rateLimit } from "@/lib/rateLimit";

const Body = z.object({ code: z.string().min(1).max(300), category: z.string().regex(/^[a-z0-9-]+$/).optional() });

export async function POST(req: Request) {
  const rl = rateLimit(clientKey(req, "scan"), 20);
  if (!rl.ok) return Response.json({ error: "Zu viele Anfragen. Bitte kurz warten." }, { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Ungültige Eingabe" }, { status: 400 });
  const repo = getRepository();
  const { category } = parsed.data;
  if (category && !(await repo.listCategories()).some((c) => c.slug === category)) {
    return Response.json({ error: "Unbekannte Kategorie" }, { status: 400 });
  }
  return Response.json(await resolveScan(parsed.data.code, repo, { category }));
}
