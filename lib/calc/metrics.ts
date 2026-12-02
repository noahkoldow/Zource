import type { Product } from "../types";

/** Alle Kennzahlen werden abgeleitet, nie gespeichert. null = nicht berechenbar. */

/** Preis pro Portion. packPrice = Preis der Packung in EUR. */
export function pricePerServing(p: Pick<Product, "servingsPerPack">, packPrice: number | null): number | null {
  if (packPrice == null || !(packPrice > 0) || !(p.servingsPerPack > 0)) return null;
  return packPrice / p.servingsPerPack;
}

function pricePerGrams(grams: number | null, target: number, p: Pick<Product, "servingsPerPack">, packPrice: number | null): number | null {
  if (packPrice == null || !(packPrice > 0) || grams == null || !(grams > 0)) return null;
  const totalGrams = grams * p.servingsPerPack;
  return (packPrice / totalGrams) * target;
}

export const pricePer25gCarbs = (p: Pick<Product, "carbsG" | "servingsPerPack">, price: number | null) =>
  pricePerGrams(p.carbsG, 25, p, price);

export const pricePer20gProtein = (p: Pick<Product, "proteinG" | "servingsPerPack">, price: number | null) =>
  pricePerGrams(p.proteinG, 20, p, price);

/** Anteil Zucker an den Kohlenhydraten (0–1). */
export function sugarShare(p: Pick<Product, "sugarG" | "carbsG">): number | null {
  if (p.sugarG == null || p.carbsG == null || !(p.carbsG > 0)) return null;
  return p.sugarG / p.carbsG;
}

export function carbsPerEuro(p: Pick<Product, "carbsG" | "servingsPerPack">, price: number | null): number | null {
  if (price == null || !(price > 0) || p.carbsG == null) return null;
  return (p.carbsG * p.servingsPerPack) / price;
}

export const formatEur = (v: number | null) =>
  v == null ? "–" : new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(v);
