import { describe, expect, it, vi } from "vitest";
import { MemoryRepository } from "@/lib/data/repository";
import { resolveScan } from "@/lib/scan/flow";
import { gtinChecksumValid, normalizeCode } from "@/lib/scan/code";
import { mapOff, isIncomplete, inferCategory } from "@/lib/scan/off";

const GOOD = "4006381333931"; // gültige EAN-13 (Prüfziffer ok)
const offBody = (extra = {}) => ({
  status: 1,
  product: {
    product_name: "Test Gel", brands: "TestMarke, Zweit", categories_tags: ["en:energy-gels"],
    serving_quantity: 40, product_quantity: 400,
    nutriments: { "energy-kcal_100g": 250, carbohydrates_100g: 60, sugars_100g: 30, proteins_100g: 0, fat_100g: 0, sodium_100g: 0.2 },
    ingredients_text: "Maltodextrin, Sucralose", ingredients_analysis_tags: ["en:vegan"], ...extra,
  },
});
const okFetch = (body: unknown, status = 200) => vi.fn(async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;
const NOW = new Date("2026-12-02T10:00:00Z");

describe("Strichcode", () => {
  it("Prüfziffer", () => { expect(gtinChecksumValid(GOOD)).toBe(true); expect(gtinChecksumValid("4006381333932")).toBe(false); });
  it("normalisiert UPC-A, GS1 Digital Link und lehnt Müll ab", () => {
    expect(normalizeCode(" " + GOOD + " ")).toBe(GOOD);
    expect(normalizeCode(`https://id.gs1.org/01/${GOOD}/10/ABC`)).toBe(GOOD);
    expect(normalizeCode("036000291452")).toBe("0036000291452");
    expect(normalizeCode("abc")).toBeNull();
    expect(normalizeCode("12345")).toBeNull();
  });
});

describe("Scan-Ablauf", () => {
  it("(a) eigene Datenbank zuerst, kein Netzwerkzugriff", async () => {
    const repo = new MemoryRepository();
    const first = (await repo.listProducts())[0];
    await repo.upsertProduct({ ...first, id: "local-1", ean: GOOD });
    const f = okFetch(offBody());
    const r = await resolveScan(GOOD, repo, { fetcher: f });
    expect(r.status).toBe("found_local");
    expect(f).not.toHaveBeenCalled();
  });
  it("(b)+(c) Open Food Facts, Speichern mit Quelle und Zeitstempel", async () => {
    const repo = new MemoryRepository();
    const r = await resolveScan(GOOD, repo, { fetcher: okFetch(offBody()), now: NOW });
    expect(r.status).toBe("found_off");
    if (r.status !== "found_off") return;
    expect(r.product).toMatchObject({ source: "open_food_facts", updatedAt: NOW.toISOString(), category: "gels", brand: "TestMarke", ean: GOOD });
    expect(r.product.carbsG).toBeCloseTo(24); // 60 g/100 g × 40 g Portion
    expect(r.product.servingsPerPack).toBe(10);
    expect(r.product.sodiumMg).toBe(80);
    expect(r.product.sweeteners).toEqual(["Sucralose"]);
    expect(await repo.findByEan(GOOD)).not.toBeNull();
    // zweiter Scan kommt aus der eigenen Datenbank
    const again = await resolveScan(GOOD, repo, { fetcher: okFetch({ status: 0 }) });
    expect(again.status).toBe("found_local");
  });
  it("(d) nirgends gefunden: melden", async () => {
    const repo = new MemoryRepository();
    const r = await resolveScan(GOOD, repo, { fetcher: okFetch({ status: 0 }, 404), now: NOW });
    expect(r.status).toBe("not_found");
    expect(await repo.listReports()).toEqual([{ ean: GOOD, createdAt: NOW.toISOString() }]);
  });
  it("unvollständige Einträge werden markiert", async () => {
    const repo = new MemoryRepository();
    const r = await resolveScan(GOOD, repo, { fetcher: okFetch({ status: 1, product: { product_name: "X", categories_tags: ["en:energy-gels"], nutriments: { carbohydrates_100g: 50 } } }) });
    expect(r.status).toBe("found_off");
    if (r.status !== "found_off") return;
    expect(r.incomplete).toBe(true);
    expect(r.missing).toContain("Portionsgröße");
    expect(r.product.kcal).toBeNull(); // unbekannt bleibt null, nie 0
  });
  it("Kategorie unbekannt: Rückfrage statt stilles Raten", async () => {
    const repo = new MemoryRepository();
    const f = okFetch(offBody({ categories_tags: ["en:snacks"] }));
    const r = await resolveScan(GOOD, repo, { fetcher: f });
    expect(r.status).toBe("needs_category");
    expect(await repo.findByEan(GOOD)).toBeNull();
    const r2 = await resolveScan(GOOD, repo, { fetcher: f, category: "riegel" });
    expect(r2.status).toBe("found_off");
  });
  it("ungültiger Code und Netzwerkfehler", async () => {
    const repo = new MemoryRepository();
    expect((await resolveScan("123", repo)).status).toBe("invalid_code");
    const boom = vi.fn(async () => { throw new Error("offline"); }) as unknown as typeof fetch;
    expect((await resolveScan(GOOD, repo, { fetcher: boom })).status).toBe("source_unavailable");
    expect((await resolveScan(GOOD, repo, { fetcher: okFetch({}, 503) })).status).toBe("source_unavailable");
    expect(await repo.listReports()).toEqual([]); // Fehler ist kein "nicht gefunden"
  });
  it("vollständiger Eintrag ist nicht unvollständig", () => {
    const m = mapOff({ code: GOOD, ...offBody().product });
    expect(m.missing).toEqual([]);
    expect(isIncomplete(m.product)).toBe(false);
  });
});

describe("Kategorie-Erkennung", () => {
  it("Proteinriegel ist Riegel, nicht Pulver", () => {
    expect(inferCategory(["en:dietary-supplements", "en:protein-bars", "en:snacks"])).toBe("riegel");
  });
  it("Pulver, Getränk, Gel, unbekannt", () => {
    expect(inferCategory(["en:protein-powders"])).toBe("pulver");
    expect(inferCategory(["en:sports-drinks"])).toBe("getraenke");
    expect(inferCategory(["en:energy-gels"])).toBe("gels");
    expect(inferCategory(["en:snacks"])).toBeNull();
  });
});

describe("Preis-Kennzahlen brauchen Portions- und Packungsgröße", () => {
  it("fehlende Packungsgröße markiert den Eintrag als unvollständig", () => {
    const b = offBody().product as Record<string, unknown>;
    delete b.product_quantity;
    const m = mapOff({ code: GOOD, ...(b as object) });
    expect(m.missing).toEqual(["Packungsgröße"]);
    expect(isIncomplete(m.product)).toBe(true);
  });
});
