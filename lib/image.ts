/** Bilder nur von Open Food Facts (CC-BY-SA) und nur über unseren Proxy (/api/img). */
const HOSTS = new Set(["images.openfoodfacts.org"]);

export function isAllowedImage(u: string): boolean {
  try { const x = new URL(u); return x.protocol === "https:" && HOSTS.has(x.hostname); } catch { return false; }
}
export const imageProxy = (u: string) => `/api/img?u=${encodeURIComponent(u)}`;
