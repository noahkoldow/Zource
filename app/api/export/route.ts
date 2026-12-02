import { getRepository } from "@/lib/data/repository";
import { toCsv, toJson } from "@/lib/export";

/** Open-Data-Dump: /api/export?format=json|csv */
export async function GET(req: Request) {
  const format = new URL(req.url).searchParams.get("format") === "csv" ? "csv" : "json";
  const products = await getRepository().listProducts();
  if (format === "csv") {
    return new Response(toCsv(products), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="zource-products.csv"' } });
  }
  return new Response(JSON.stringify(toJson(products), null, 2), { headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": 'attachment; filename="zource-products.json"' } });
}
