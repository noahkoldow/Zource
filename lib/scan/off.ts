import type { Product } from "../types";
import { isAllowedImage } from "../image";

/** Open Food Facts: Abruf und Abbildung auf das Zource-Datenmodell. Daten unter ODbL. */
export const OFF_BASE = "https://world.openfoodfacts.org";
export const USER_AGENT = "Zource/0.1 (Sporternaehrung-Vergleich; open data)";
const FIELDS = "code,image_front_url,product_name,brands,categories_tags,serving_quantity,product_quantity,nutriments,ingredients_text,ingredients_analysis_tags,origins,completeness";

export type OffProduct = {
  code: string;
  product_name?: string;
  brands?: string;
  categories_tags?: string[];
  serving_quantity?: number | string;
  product_quantity?: number | string;
  nutriments?: Record<string, number | string | undefined>;
  ingredients_text?: string;
  ingredients_analysis_tags?: string[];
  origins?: string;
  image_front_url?: string;
};

export type Fetcher = typeof fetch;

export async function fetchOff(code: string, f: Fetcher = fetch): Promise<OffProduct | null> {
  const url = `${OFF_BASE}/api/v2/product/${encodeURIComponent(code)}.json?fields=${FIELDS}`;
  let res: Response | null = null;
  // Zeitlimit 8 s; bei Überlast (429/5xx) genau ein weiterer Versuch.
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      res = await f(url, { headers: { "User-Agent": USER_AGENT }, signal: AbortSignal.timeout(8000) });
    } catch (e) {
      if (attempt === 1) throw new Error(e instanceof Error && e.name === "TimeoutError" ? "Zeitüberschreitung bei Open Food Facts" : "Open Food Facts nicht erreichbar");
      continue;
    }
    if (res.status !== 429 && res.status < 500) break;
    if (attempt === 0) await new Promise((r) => setTimeout(r, 600));
  }
  if (!res) throw new Error("Open Food Facts nicht erreichbar");
  if (!res.ok) {
    if (res.status === 404) return null;
    throw new Error(`Open Food Facts antwortet mit ${res.status}`);
  }
  const j = (await res.json()) as { status?: number; product?: OffProduct };
  return j.status === 1 && j.product ? { ...j.product, code } : null;
}

const num = (v: unknown): number | null => {
  const n = typeof v === "string" ? Number(v.replace(",", ".")) : typeof v === "number" ? v : NaN;
  return Number.isFinite(n) && n >= 0 ? n : null;
};

export function inferCategory(tags: string[] = []): string | null {
  const t = tags.join(" ");
  if (/gel/.test(t) && /(energy|sport)/.test(t)) return "gels";
  if (/(electrolyte|effervescent|hydration)/.test(t)) return "elektrolyte";
  if (/(\bbars?\b|-bars?\b|riegel)/.test(t)) return "riegel"; // vor Pulver: "protein-bars" ist kein Pulver
  if (/(powder|whey|pulver)/.test(t)) return "pulver";
  if (/(sport|isotonic|energy-drink|beverage|drink)/.test(t)) return "getraenke";
  return null;
}

const SWEETENERS: [RegExp, string][] = [
  [/sucralos/i, "Sucralose"], [/aspartam/i, "Aspartam"], [/acesulfam/i, "Acesulfam K"],
  [/steviol|stevia/i, "Steviolglykoside"], [/erythrit/i, "Erythrit"], [/xylit/i, "Xylit"],
  [/saccharin/i, "Saccharin"], [/cyclamat/i, "Cyclamat"], [/sorbit/i, "Sorbit"],
];

/** Anteil bekannter Pflichtfelder (0–1). Eigene Berechnung, nicht der OFF-Wert. */
export const LOW_COMPLETENESS = 0.75;
export const isIncomplete = (p: Pick<Product, "completeness">) => p.completeness < LOW_COMPLETENESS;

export type Mapped = { product: Product; missing: string[]; inferredCategory: string | null };

export function mapOff(o: OffProduct, now = new Date()): Mapped {
  const nu = o.nutriments ?? {};
  const servingG = num(o.serving_quantity);
  const packG = num(o.product_quantity);
  const basisG = servingG && servingG > 0 ? servingG : 100;
  const per = (key: string): number | null => {
    const v100 = num(nu[`${key}_100g`]);
    if (v100 == null) return null;
    return Math.round(((v100 * basisG) / 100) * 10) / 10;
  };
  const sodium100 = num(nu["sodium_100g"]);
  const salt100 = num(nu["salt_100g"]);
  const sodiumG100 = sodium100 ?? (salt100 != null ? salt100 / 2.5 : null);
  const sodiumMg = sodiumG100 == null ? null : Math.round(sodiumG100 * 1000 * (basisG / 100));
  const caffeine = num(nu["caffeine_100g"]);

  const fields: Record<string, boolean> = {
    "Kalorien": per("energy-kcal") != null,
    "Kohlenhydrate": per("carbohydrates") != null,
    "Zucker": per("sugars") != null,
    "Protein": per("proteins") != null,
    "Fett": per("fat") != null,
    "Natrium/Salz": sodiumMg != null,
    "Portionsgröße": !!(servingG && servingG > 0),
    "Packungsgröße": !!(packG && packG > 0),
  };
  const missing = Object.entries(fields).filter(([, ok]) => !ok).map(([k]) => k);
  let completeness = (Object.keys(fields).length - missing.length) / Object.keys(fields).length;
  // Ohne Portions- oder Packungsgröße sind alle Preis-Kennzahlen unzuverlässig: immer als unvollständig markieren.
  if (!fields["Portionsgröße"] || !fields["Packungsgröße"]) completeness = Math.min(completeness, LOW_COMPLETENESS - 0.05);

  const tags = o.ingredients_analysis_tags ?? [];
  const vegan = tags.includes("en:vegan") ? true : tags.includes("en:non-vegan") ? false : null;
  const sweeteners = SWEETENERS.filter(([re]) => re.test(o.ingredients_text ?? "")).map(([, n]) => n);
  const origins = (o.origins ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const inferredCategory = inferCategory(o.categories_tags);

  const product: Product = {
    id: `off-${o.code}`,
    ean: o.code,
    name: (o.product_name ?? "").trim() || `Produkt ${o.code}`,
    brand: (o.brands ?? "").split(",")[0].trim() || "Unbekannt",
    category: inferredCategory ?? "",
    servingSizeG: basisG,
    servingsPerPack: packG && packG > 0 ? Math.max(1, Math.round(packG / basisG)) : 1,
    kcal: per("energy-kcal"),
    carbsG: per("carbohydrates"),
    sugarG: per("sugars"),
    proteinG: per("proteins"),
    fatG: per("fat"),
    sodiumMg,
    caffeineMg: caffeine == null ? 0 : Math.round(caffeine * 1000 * (basisG / 100)),
    sweeteners,
    vegan,
    ingredientOrigins: origins.map((origin) => ({ ingredient: "Zutaten (Angabe laut Quelle)", origin })),
    affiliateLinks: [],
    imageUrl: o.image_front_url && isAllowedImage(o.image_front_url) ? o.image_front_url : null,
    source: "open_food_facts",
    completeness,
    updatedAt: now.toISOString(),
  };
  return { product, missing, inferredCategory };
}
