import type { AffiliateLink, Product } from "./types";

/** Händlerlink eines Produkts per Index. Nur https-Ziele; nie eine frei übergebene URL (kein Open Redirect). */
export function resolveAffiliate(p: Product | null, index: number): AffiliateLink | null {
  if (!p || !Number.isInteger(index) || index < 0) return null;
  const l = p.affiliateLinks[index];
  if (!l) return null;
  try { return new URL(l.url).protocol === "https:" ? l : null; } catch { return null; }
}

export const redirectHref = (productId: string, index: number) => `/weiter?p=${encodeURIComponent(productId)}&r=${index}`;
export const AFFILIATE_REL = "sponsored nofollow noopener noreferrer";
