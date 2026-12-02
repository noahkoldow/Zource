import { describe, expect, it } from "vitest";
import { carbsPerEuro, pricePer20gProtein, pricePer25gCarbs, pricePerServing, sugarShare } from "@/lib/calc/metrics";
import { computeAdvantages } from "@/lib/calc/advantages";
import { PRODUCTS } from "@/lib/data/seed";
import { ProductSchema } from "@/lib/types";
import { MemoryRepository } from "@/lib/data/repository";

const byId = (id: string) => PRODUCTS.find((p) => p.id === id)!;

describe("Kennzahlen", () => {
  it("Preis pro Portion", () => expect(pricePerServing(byId("demo-gel-a"), 17.5)).toBeCloseTo(1.75));
  it("Preis pro 25 g Carbs: 17,50 € / (22 g × 10) × 25", () =>
    expect(pricePer25gCarbs(byId("demo-gel-a"), 17.5)).toBeCloseTo((17.5 / 220) * 25));
  it("Preis pro 20 g Protein", () =>
    expect(pricePer20gProtein(byId("demo-bar-b"), 21)).toBeCloseTo((21 / (15 * 15)) * 20));
  it("ohne Preis: nur €-Kennzahlen entfallen", () => {
    expect(pricePer25gCarbs(byId("demo-gel-a"), null)).toBeNull();
    expect(pricePerServing(byId("demo-gel-a"), null)).toBeNull();
    expect(sugarShare(byId("demo-gel-a"))).toBeCloseTo(0.5);
  });
  it("Carbs = 0 oder unbekannt ergibt null, nie Infinity", () => {
    expect(pricePer25gCarbs({ ...byId("demo-gel-a"), carbsG: 0 }, 10)).toBeNull();
    expect(pricePer25gCarbs({ ...byId("demo-gel-a"), carbsG: null }, 10)).toBeNull();
    expect(carbsPerEuro(byId("demo-gel-a"), 0)).toBeNull();
  });
  it("ungültige Preise (negativ, NaN) werden abgelehnt", () => {
    expect(pricePer25gCarbs(byId("demo-gel-a"), -5)).toBeNull();
    expect(pricePer25gCarbs(byId("demo-gel-a"), NaN)).toBeNull();
  });
});

describe("Vorteile", () => {
  const gels = PRODUCTS.filter((p) => p.category === "gels");
  it("markiert nur eindeutige Bestwerte", () => {
    const adv = computeAdvantages(gels, { "demo-gel-a": 17.5, "demo-gel-b": 12, "demo-gel-c": 14.4 });
    expect(adv.find((a) => a.key === "carbs")?.productId).toBe("demo-gel-b");
    expect(adv.find((a) => a.key === "sugarShare")?.productId).toBe("demo-gel-b");
  });
  it("ohne Preise keine €-Aussagen", () => {
    const adv = computeAdvantages(gels, {});
    expect(adv.some((a) => a.key === "carbsPerEuro" || a.key === "price25")).toBe(false);
  });
  it("Gleichstand erzeugt keine Aussage; einzelnes Produkt keine Vorteile", () => {
    expect(computeAdvantages([gels[0], { ...gels[0], id: "x" }]).length).toBe(0);
    expect(computeAdvantages([gels[0]])).toEqual([]);
  });
});

describe("Datenmodell", () => {
  it("alle Seed-Produkte sind gültig und als Demo markiert", () => {
    PRODUCTS.forEach((p) => { expect(ProductSchema.safeParse(p).success).toBe(true); expect(p.source).toBe("demo"); });
  });
  it("lehnt negative Werte ab", () => {
    expect(ProductSchema.safeParse({ ...PRODUCTS[0], carbsG: -1 }).success).toBe(false);
  });
  it("lehnt ungültige EAN ab", () => {
    expect(ProductSchema.safeParse({ ...PRODUCTS[0], ean: "123" }).success).toBe(false);
    expect(ProductSchema.safeParse({ ...PRODUCTS[0], ean: "4006381333931" }).success).toBe(true);
  });
  it("Repository: neue Kategorie ergänzbar, Doppelte abgelehnt", async () => {
    const r = new MemoryRepository();
    await r.addCategory({ slug: "tabs", name: "Tabs", description: "", features: [] });
    await expect(r.addCategory({ slug: "tabs", name: "Tabs", description: "", features: [] })).rejects.toThrow();
    expect((await r.listCategories()).length).toBe(6);
  });
});

import { resolveAffiliate, redirectHref } from "@/lib/affiliate";
describe("Affiliate", () => {
  const p = PRODUCTS[0];
  it("löst Link per Index auf, nie eine fremde URL", () => {
    expect(resolveAffiliate(p, 0)?.retailer).toBe("Demo-Händler");
    expect(resolveAffiliate(p, 1)).toBeNull();
    expect(resolveAffiliate(p, -1)).toBeNull();
    expect(resolveAffiliate(null, 0)).toBeNull();
  });
  it("lehnt nicht-https-Ziele ab", () => {
    expect(resolveAffiliate({ ...p, affiliateLinks: [{ retailer: "x", url: "javascript:alert(1)", program: "x" }] }, 0)).toBeNull();
    expect(resolveAffiliate({ ...p, affiliateLinks: [{ retailer: "x", url: "http://example.com", program: "x" }] }, 0)).toBeNull();
  });
  it("Redirect-Link enthält nur Produkt-ID und Index", () => expect(redirectHref("a b", 2)).toBe("/weiter?p=a%20b&r=2"));
});
