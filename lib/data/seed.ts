import type { Category, Product } from "../types";

/**
 * DEMO-DATEN. Alle Produkte, Marken und Werte sind erfunden und dienen nur der
 * Entwicklung (source = "demo"). Sie sind keine realen Produkte und keine realen Zahlen.
 * Echte Daten kommen ab Phase 3 aus Open Food Facts.
 */
export const DEMO_PRICES: Record<string, number> = {
  "demo-gel-a": 17.5, "demo-gel-b": 12.0, "demo-gel-c": 14.4,
  "demo-bar-a": 14.4, "demo-bar-b": 21.0,
  "demo-pow-a": 29.0, "demo-pow-b": 22.0,
  "demo-elec-a": 9.0, "demo-elec-b": 12.0,
  "demo-drink-a": 12.0, "demo-drink-b": 8.4,
};

export const CATEGORIES: Category[] = [
  { slug: "gels", name: "Gels", description: "Energie-Gels zum Einnehmen unterwegs.", features: ["carbsG", "sugarG", "sodiumMg", "caffeineMg", "kcal", "vegan"] },
  { slug: "riegel", name: "Riegel", description: "Energie- und Proteinriegel.", features: ["carbsG", "sugarG", "proteinG", "kcal", "vegan"] },
  { slug: "pulver", name: "Pulver", description: "Kohlenhydrat- und Proteinpulver zum Anrühren.", features: ["carbsG", "proteinG", "sodiumMg", "caffeineMg", "sweeteners", "vegan"] },
  { slug: "elektrolyte", name: "Elektrolyte", description: "Tabs und Pulver zur Natrium-Zufuhr.", features: ["sodiumMg", "caffeineMg", "sweeteners", "vegan"] },
  { slug: "getraenke", name: "Getränke", description: "Trinkfertige Sportgetränke.", features: ["carbsG", "sugarG", "sodiumMg", "caffeineMg", "kcal", "sweeteners"] },
];

const T = "2026-12-02T00:00:00.000Z";
const base = { ean: null, ingredientOrigins: [], affiliateLinks: [], source: "demo" as const, completeness: 1, updatedAt: T };

function p(x: Omit<Product, keyof typeof base> & Partial<typeof base>): Product {
  return { ...base, ...x };
}

const RAW: Product[] = [
  p({ id: "demo-gel-a", name: "Demo Gel A", brand: "Demo-Marke", category: "gels", servingSizeG: 40, servingsPerPack: 10, kcal: 90, carbsG: 22, sugarG: 11, proteinG: 0, fatG: 0, sodiumMg: 50, caffeineMg: 0, sweeteners: [], vegan: true }),
  p({ id: "demo-gel-b", name: "Demo Gel B", brand: "Demo-Marke", category: "gels", servingSizeG: 60, servingsPerPack: 12, kcal: 100, carbsG: 25, sugarG: 6, proteinG: 0, fatG: 0, sodiumMg: 200, caffeineMg: 75, sweeteners: [], vegan: true }),
  p({ id: "demo-gel-c", name: "Demo Gel C", brand: "Demo-Marke", category: "gels", servingSizeG: 45, servingsPerPack: 12, kcal: 85, carbsG: 21, sugarG: 15, proteinG: 0, fatG: 0, sodiumMg: 30, caffeineMg: 0, sweeteners: ["Sucralose"], vegan: false }),
  p({ id: "demo-bar-a", name: "Demo Riegel A", brand: "Demo-Marke", category: "riegel", servingSizeG: 55, servingsPerPack: 12, kcal: 210, carbsG: 34, sugarG: 14, proteinG: 4, fatG: 6, sodiumMg: 120, caffeineMg: 0, sweeteners: [], vegan: true }),
  p({ id: "demo-bar-b", name: "Demo Riegel B", brand: "Demo-Marke", category: "riegel", servingSizeG: 60, servingsPerPack: 15, kcal: 230, carbsG: 28, sugarG: 9, proteinG: 15, fatG: 7, sodiumMg: 180, caffeineMg: 0, sweeteners: ["Erythrit"], vegan: false }),
  p({ id: "demo-pow-a", name: "Demo Carb-Pulver A", brand: "Demo-Marke", category: "pulver", servingSizeG: 90, servingsPerPack: 15, kcal: 340, carbsG: 85, sugarG: 3, proteinG: 0, fatG: 0, sodiumMg: 400, caffeineMg: 0, sweeteners: [], vegan: true }),
  p({ id: "demo-pow-b", name: "Demo Carb-Pulver B", brand: "Demo-Marke", category: "pulver", servingSizeG: 70, servingsPerPack: 20, kcal: 270, carbsG: 66, sugarG: 20, proteinG: 2, fatG: 0, sodiumMg: 250, caffeineMg: 50, sweeteners: [], vegan: true }),
  p({ id: "demo-elec-a", name: "Demo Elektrolyt-Tabs A", brand: "Demo-Marke", category: "elektrolyte", servingSizeG: 4, servingsPerPack: 20, kcal: 5, carbsG: 1, sugarG: 0, proteinG: 0, fatG: 0, sodiumMg: 300, caffeineMg: 0, sweeteners: ["Sucralose"], vegan: true }),
  p({ id: "demo-elec-b", name: "Demo Elektrolyt-Pulver B", brand: "Demo-Marke", category: "elektrolyte", servingSizeG: 6, servingsPerPack: 30, kcal: 15, carbsG: 3, sugarG: 2, proteinG: 0, fatG: 0, sodiumMg: 500, caffeineMg: 40, sweeteners: [], vegan: true }),
  p({ id: "demo-drink-a", name: "Demo Sportgetränk A", brand: "Demo-Marke", category: "getraenke", servingSizeG: 500, servingsPerPack: 12, kcal: 120, carbsG: 30, sugarG: 28, proteinG: 0, fatG: 0, sodiumMg: 100, caffeineMg: 0, sweeteners: [], vegan: true }),
  p({ id: "demo-drink-b", name: "Demo Sportgetränk B", brand: "Demo-Marke", category: "getraenke", servingSizeG: 500, servingsPerPack: 6, kcal: 90, carbsG: 22, sugarG: 12, proteinG: 0, fatG: 0, sodiumMg: 250, caffeineMg: 32, sweeteners: ["Steviolglykoside"], vegan: true }),
];

/** Demo-Händlerlink: example.com, kein echtes Affiliate-Programm. Echte Links werden später je Produkt gepflegt. */
export const PRODUCTS: Product[] = RAW.map((p) => ({
  ...p,
  affiliateLinks: [{ retailer: "Demo-Händler", url: `https://example.com/demo/${p.id}`, program: "Demo-Programm (kein echtes Affiliate)" }],
}));
