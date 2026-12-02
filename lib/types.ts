import { z } from "zod";

export const SOURCES = ["demo", "open_food_facts", "manual", "gs1"] as const;
export type Source = (typeof SOURCES)[number];

const nonNeg = z.number().finite().min(0);

export const AffiliateLinkSchema = z.object({
  retailer: z.string().min(1),
  url: z.string().url(),
  program: z.string().min(1),
});

export const IngredientOriginSchema = z.object({
  ingredient: z.string().min(1),
  origin: z.string().min(1),
});

export const ProductSchema = z.object({
  id: z.string().min(1),
  ean: z.string().regex(/^\d{8}$|^\d{12,14}$/, "EAN/GTIN: 8, 12, 13 oder 14 Ziffern").nullable(),
  name: z.string().min(1),
  brand: z.string().min(1),
  category: z.string().min(1), // Category.slug
  servingSizeG: nonNeg.positive(),
  servingsPerPack: z.number().int().positive(),
  kcal: nonNeg.nullable(),
  carbsG: nonNeg.nullable(),
  sugarG: nonNeg.nullable(),
  proteinG: nonNeg.nullable(),
  fatG: nonNeg.nullable(),
  sodiumMg: nonNeg.nullable(),
  caffeineMg: nonNeg.nullable(),
  sweeteners: z.array(z.string()),
  vegan: z.boolean().nullable(),
  ingredientOrigins: z.array(IngredientOriginSchema),
  affiliateLinks: z.array(AffiliateLinkSchema),
  /** Frontfoto (Open Food Facts, CC-BY-SA). Optional; nur Hosts aus lib/image.ts. */
  imageUrl: z.string().url().nullable().optional(),
  source: z.enum(SOURCES),
  completeness: z.number().min(0).max(1),
  updatedAt: z.string().datetime(),
});
/** Nährwerte je Portion. null = unbekannt (nie als 0 behandeln). */
export type Product = z.infer<typeof ProductSchema>;
export type AffiliateLink = z.infer<typeof AffiliateLinkSchema>;

export const CategorySchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  description: z.string(),
  /** Merkmale, die in der Gesamt-Matrix für diese Kategorie gelten. */
  features: z.array(z.string()),
});
export type Category = z.infer<typeof CategorySchema>;

/** Preis im Laden ist optional und gehört nicht zum Produktdatensatz. */
export const PriceSchema = z.number().finite().positive().max(1000).nullable();
