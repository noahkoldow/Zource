import { CategorySchema, ProductSchema, type Category, type Product } from "../types";
import { CATEGORIES, PRODUCTS } from "./seed";
import fs from "node:fs";

/**
 * Datenschicht. Die UI greift nur über dieses Interface zu.
 * Phase 1: In-Memory-Adapter (Demo). Später: Postgres/Supabase-Adapter mit derselben Schnittstelle.
 */
export interface Repository {
  listCategories(): Promise<Category[]>;
  addCategory(c: Category): Promise<Category>;
  listProducts(category?: string): Promise<Product[]>;
  getProduct(id: string): Promise<Product | null>;
  findByEan(ean: string): Promise<Product | null>;
  upsertProduct(p: Product): Promise<Product>;
  /** "Produkt melden": unbekannte Codes festhalten. */
  addReport(r: MissingReport): Promise<void>;
  listReports(): Promise<MissingReport[]>;
}

export type MissingReport = { ean: string; createdAt: string };

export class MemoryRepository implements Repository {
  protected cats = new Map<string, Category>();
  protected prods = new Map<string, Product>();
  protected reports: MissingReport[] = [];

  constructor(categories: Category[] = CATEGORIES, products: Product[] = PRODUCTS) {
    categories.forEach((c) => this.cats.set(c.slug, CategorySchema.parse(c)));
    products.forEach((p) => this.prods.set(p.id, ProductSchema.parse(p)));
  }
  async listCategories() { return [...this.cats.values()]; }
  async addCategory(c: Category) {
    const v = CategorySchema.parse(c);
    if (this.cats.has(v.slug)) throw new Error(`Kategorie existiert bereits: ${v.slug}`);
    this.cats.set(v.slug, v);
    return v;
  }
  async listProducts(category?: string) {
    const all = [...this.prods.values()];
    return category ? all.filter((p) => p.category === category) : all;
  }
  async getProduct(id: string) { return this.prods.get(id) ?? null; }
  async findByEan(ean: string) { return [...this.prods.values()].find((p) => p.ean === ean) ?? null; }
  async upsertProduct(p: Product) {
    const v = ProductSchema.parse(p);
    if (!this.cats.has(v.category)) throw new Error(`Unbekannte Kategorie: ${v.category}`);
    this.prods.set(v.id, v);
    return v;
  }
  async addReport(r: MissingReport) { if (!this.reports.some((x) => x.ean === r.ean)) this.reports.push(r); }
  async listReports() { return [...this.reports]; }
}

/**
 * Speichert gescannte Produkte und Meldungen in einer JSON-Datei (ZOURCE_DATA_FILE), damit sie Neustarts überstehen.
 * Gedacht für Einzelinstanz-Betrieb. Für Mehrinstanz/Serverless: Postgres-Adapter (gleiche Schnittstelle).
 */
export class FileRepository extends MemoryRepository {
  constructor(private file: string) {
    super();
    try {
      const raw = JSON.parse(fs.readFileSync(file, "utf8")) as { products?: Product[]; categories?: Category[]; reports?: MissingReport[] };
      raw.categories?.forEach((c) => { const v = CategorySchema.parse(c); if (!this.cats.has(v.slug)) this.cats.set(v.slug, v); });
      raw.products?.forEach((p) => { const v = ProductSchema.parse(p); if (this.cats.has(v.category)) this.prods.set(v.id, v); });
      raw.reports?.forEach((r) => { if (!this.reports.some((x) => x.ean === r.ean)) this.reports.push(r); });
    } catch { /* keine oder defekte Datei: mit Seed starten */ }
  }
  private async save() {
    const data = { categories: await this.listCategories(), products: (await this.listProducts()).filter((p) => p.source !== "demo"), reports: await this.listReports() };
    const tmp = this.file + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(data));
    fs.renameSync(tmp, this.file);
  }
  async upsertProduct(p: Product) { const r = await super.upsertProduct(p); await this.save(); return r; }
  async addCategory(c: Category) { const r = await super.addCategory(c); await this.save(); return r; }
  async addReport(r: MissingReport) { await super.addReport(r); await this.save(); }
}

const g = globalThis as unknown as { __zourceRepo?: Repository };
export function getRepository(): Repository {
  return (g.__zourceRepo ??= process.env.ZOURCE_DATA_FILE ? new FileRepository(process.env.ZOURCE_DATA_FILE) : new MemoryRepository());
}
