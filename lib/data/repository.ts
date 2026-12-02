import { CategorySchema, ProductSchema, type Category, type Product } from "../types";
import { CATEGORIES, PRODUCTS } from "./seed";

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
}

export class MemoryRepository implements Repository {
  private cats = new Map<string, Category>();
  private prods = new Map<string, Product>();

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
}

let instance: Repository | null = null;
export function getRepository(): Repository {
  return (instance ??= new MemoryRepository());
}
