import type { Product } from "./types";

export const LICENSE = {
  name: "Open Database License (ODbL) 1.0",
  url: "https://opendatacommons.org/licenses/odbl/1-0/",
  attribution: "Enthält Daten von Open Food Facts (ODbL), https://world.openfoodfacts.org. Share-Alike: Abgeleitete Datenbanken stehen unter derselben Lizenz.",
  notice: "Datensätze mit source=demo sind erfundene Beispieldaten und keine realen Produktdaten.",
};

const COLS = ["id", "ean", "name", "brand", "category", "servingSizeG", "servingsPerPack", "kcal", "carbsG", "sugarG", "proteinG", "fatG", "sodiumMg", "caffeineMg", "sweeteners", "vegan", "ingredientOrigins", "source", "completeness", "updatedAt"] as const;

/** CSV-Zelle: Anführungszeichen verdoppeln, Formel-Präfixe (= + - @) neutralisieren. */
export function csvCell(v: unknown): string {
  if (v == null) return "";
  let s = Array.isArray(v) ? v.map((x) => (typeof x === "object" ? JSON.stringify(x) : String(x))).join("; ") : String(v);
  if (/^[=+\-@\t\r]/.test(s) && typeof v !== "number") s = "'" + s;
  return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(products: Product[]): string {
  const head = `# ${LICENSE.attribution} Lizenz: ${LICENSE.name} (${LICENSE.url}). ${LICENSE.notice}`;
  const rows = products.map((p) => COLS.map((c) => csvCell(p[c as keyof Product])).join(","));
  return [head, COLS.join(","), ...rows].join("\n") + "\n";
}

export function toJson(products: Product[], now = new Date()) {
  // Affiliate-Links sind kein Teil der offenen Daten.
  return { license: LICENSE, generatedAt: now.toISOString(), count: products.length, products: products.map(({ affiliateLinks, ...rest }) => { void affiliateLinks; return rest; }) };
}
