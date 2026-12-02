import type { Product } from "../types";
import { carbsPerEuro, pricePer25gCarbs, sugarShare } from "./metrics";

export type Advantage = { productId: string; key: string; label: string };
type Metric = { key: string; label: string; value: (p: Product, price: number | null) => number | null; better: "high" | "low" };

const METRICS: Metric[] = [
  { key: "carbsPerEuro", label: "Meiste Kohlenhydrate pro €", value: (p, pr) => carbsPerEuro(p, pr), better: "high" },
  { key: "price25", label: "Niedrigster Preis pro 25 g Carbs", value: (p, pr) => pricePer25gCarbs(p, pr), better: "low" },
  { key: "carbs", label: "Meiste Kohlenhydrate je Portion", value: (p) => p.carbsG, better: "high" },
  { key: "sugarShare", label: "Niedrigster Zuckeranteil an den Carbs", value: (p) => sugarShare(p), better: "low" },
  { key: "sodium", label: "Meiste Natrium je Portion", value: (p) => p.sodiumMg, better: "high" },
  { key: "protein", label: "Meiste Protein je Portion", value: (p) => p.proteinG, better: "high" },
  { key: "kcal", label: "Wenigste Kalorien je Portion", value: (p) => p.kcal, better: "low" },
];

/**
 * Stärken je Produkt: nur echte, eindeutige Bestwerte aus den Daten.
 * Gleichstand und fehlende Werte erzeugen keine Aussage. Es gibt keine Nachteile.
 * prices: Preis der Packung je Produkt-ID (optional).
 */
export function computeAdvantages(products: Product[], prices: Record<string, number | null> = {}): Advantage[] {
  if (products.length < 2) return [];
  const out: Advantage[] = [];
  for (const m of METRICS) {
    const vals = products
      .map((p) => ({ id: p.id, v: m.value(p, prices[p.id] ?? null) }))
      .filter((x): x is { id: string; v: number } => x.v != null && Number.isFinite(x.v));
    if (vals.length < 2) continue;
    const best = m.better === "high" ? Math.max(...vals.map((x) => x.v)) : Math.min(...vals.map((x) => x.v));
    const winners = vals.filter((x) => x.v === best);
    if (winners.length === 1) out.push({ productId: winners[0].id, key: m.key, label: m.label });
  }
  return out;
}
