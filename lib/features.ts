import type { Product } from "./types";
import { pricePer20gProtein, pricePer25gCarbs, pricePerServing, sugarShare } from "./calc/metrics";

export type Row = {
  key: string;
  label: string;
  unit: string;
  digits: number;
  better: "high" | "low" | null;
  get: (p: Product, price: number | null) => number | null;
};

/** Numerische Vergleichsmerkmale (Werte je Portion). */
export const NUMERIC: Row[] = [
  { key: "pricePerServing", label: "Preis pro Portion", unit: "€", digits: 2, better: "low", get: (p, pr) => pricePerServing(p, pr) },
  { key: "price25", label: "Preis pro 25 g Carbs", unit: "€", digits: 2, better: "low", get: (p, pr) => pricePer25gCarbs(p, pr) },
  { key: "price20", label: "Preis pro 20 g Protein", unit: "€", digits: 2, better: "low", get: (p, pr) => pricePer20gProtein(p, pr) },
  { key: "kcal", label: "Kalorien", unit: "kcal", digits: 0, better: null, get: (p) => p.kcal },
  { key: "carbsG", label: "Kohlenhydrate", unit: "g", digits: 0, better: "high", get: (p) => p.carbsG },
  { key: "sugarG", label: "Zucker", unit: "g", digits: 0, better: "low", get: (p) => p.sugarG },
  { key: "sugarShare", label: "Zuckeranteil an Carbs", unit: "%", digits: 0, better: "low", get: (p) => { const s = sugarShare(p); return s == null ? null : s * 100; } },
  { key: "proteinG", label: "Protein", unit: "g", digits: 0, better: "high", get: (p) => p.proteinG },
  { key: "fatG", label: "Fett", unit: "g", digits: 0, better: null, get: (p) => p.fatG },
  { key: "sodiumMg", label: "Natrium", unit: "mg", digits: 0, better: null, get: (p) => p.sodiumMg },
  { key: "caffeineMg", label: "Koffein", unit: "mg", digits: 0, better: null, get: (p) => p.caffeineMg },
];

/** Merkmale der Kategorie-Matrix (Schlüssel wie in Category.features). */
export const FEATURE_LABELS: Record<string, { label: string; unit: string }> = {
  carbsG: { label: "Kohlenhydrate", unit: "g" },
  sugarG: { label: "Zucker", unit: "g" },
  proteinG: { label: "Protein", unit: "g" },
  kcal: { label: "Kalorien", unit: "kcal" },
  sodiumMg: { label: "Natrium", unit: "mg" },
  caffeineMg: { label: "Koffein", unit: "mg" },
  sweeteners: { label: "Süßungsmittel", unit: "" },
  vegan: { label: "Vegan", unit: "" },
};

export const fmt = (v: number | null, digits = 0) =>
  v == null ? "–" : new Intl.NumberFormat("de-DE", { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);

/** Eindeutiger Bestwert-Index einer Zeile, sonst -1. */
export function bestIndex(values: (number | null)[], better: "high" | "low" | null): number {
  if (!better) return -1;
  const known = values.filter((v): v is number => v != null);
  if (known.length < 2) return -1;
  const best = better === "high" ? Math.max(...known) : Math.min(...known);
  const idx = values.map((v, i) => (v === best ? i : -1)).filter((i) => i >= 0);
  return idx.length === 1 ? idx[0] : -1;
}
