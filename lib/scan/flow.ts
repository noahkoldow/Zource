import type { Repository } from "../data/repository";
import type { Product } from "../types";
import { normalizeCode } from "./code";
import { fetchOff, isIncomplete, mapOff, type Fetcher } from "./off";

export type ScanResult =
  | { status: "invalid_code" }
  | { status: "found_local"; product: Product; incomplete: boolean }
  | { status: "found_off"; product: Product; incomplete: boolean; missing: string[] }
  | { status: "needs_category"; draft: Product; incomplete: boolean; missing: string[] }
  | { status: "not_found"; code: string; reported: boolean; offContributeUrl: string }
  | { status: "source_unavailable"; code: string; message: string };

export type ScanOptions = { fetcher?: Fetcher; category?: string; now?: Date };

/**
 * Scan-Ablauf: (a) eigene Datenbank, (b) Open Food Facts,
 * (c) Treffer mit Quelle und Zeitstempel speichern, (d) sonst "Produkt melden".
 * Unvollständige Einträge werden markiert (incomplete), nie still verwendet.
 */
export async function resolveScan(raw: string, repo: Repository, opts: ScanOptions = {}): Promise<ScanResult> {
  const code = normalizeCode(raw);
  if (!code) return { status: "invalid_code" };

  const local = await repo.findByEan(code);
  if (local) return { status: "found_local", product: local, incomplete: isIncomplete(local) };

  let off;
  try {
    off = await fetchOff(code, opts.fetcher);
  } catch (e) {
    return { status: "source_unavailable", code, message: e instanceof Error ? e.message : "Quelle nicht erreichbar" };
  }
  if (!off) {
    await repo.addReport({ ean: code, createdAt: (opts.now ?? new Date()).toISOString() });
    return { status: "not_found", code, reported: true, offContributeUrl: `https://world.openfoodfacts.org/cgi/product.pl?type=search_or_add&code=${code}` };
  }

  const { product, missing, inferredCategory } = mapOff(off, opts.now);
  const category = opts.category ?? inferredCategory;
  const incomplete = isIncomplete(product);
  if (!category) return { status: "needs_category", draft: product, incomplete, missing };
  const saved = await repo.upsertProduct({ ...product, category });
  return { status: "found_off", product: saved, incomplete, missing };
}
