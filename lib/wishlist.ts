/** Merkliste im Browser (localStorage). Phase 4 baut darauf die Merklisten-Seite. */
const KEY = "zource.wishlist.v1";
export type WishItem = { id: string; price: number | null; addedAt: string };

export function readWishlist(): WishItem[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => x && typeof x.id === "string") : [];
  } catch { return []; }
}
export function addToWishlist(id: string, price: number | null): WishItem[] {
  const list = readWishlist().filter((x) => x.id !== id);
  list.push({ id, price, addedAt: new Date().toISOString() });
  localStorage.setItem(KEY, JSON.stringify(list));
  return list;
}
export function removeFromWishlist(id: string): WishItem[] {
  const list = readWishlist().filter((x) => x.id !== id);
  localStorage.setItem(KEY, JSON.stringify(list));
  return list;
}
