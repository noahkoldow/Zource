"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { PriceSchema } from "@/lib/types";
import { readWishlist, removeFromWishlist, addToWishlist, type WishItem } from "@/lib/wishlist";
import { formatEur, pricePer25gCarbs } from "@/lib/calc/metrics";
import { AFFILIATE_REL, redirectHref } from "@/lib/affiliate";
import { imageProxy } from "@/lib/image";

export function Wishlist() {
  const [items, setItems] = useState<WishItem[] | null>(null);
  const [products, setProducts] = useState<Record<string, Product>>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const list = readWishlist();
    setItems(list);
    if (!list.length) return;
    fetch(`/api/products?ids=${list.map((i) => encodeURIComponent(i.id)).join(",")}`)
      .then((r) => r.json())
      .then((ps: Product[]) => setProducts(Object.fromEntries(ps.map((p) => [p.id, p]))))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const byCat = useMemo(() => {
    const m: Record<string, string[]> = {};
    (items ?? []).forEach((i) => { const p = products[i.id]; if (p) (m[p.category] ??= []).push(p.id); });
    return m;
  }, [items, products]);

  if (items === null) return <p className="p-5">Lädt …</p>;
  if (!items.length) {
    return (
      <div className="p-5 flex flex-col gap-4">
        <p>Noch nichts gemerkt. Merke Produkte im Vergleich oder nach dem Scan.</p>
        <div className="flex gap-3"><Link href="/scan" className="btn-primary inline-flex items-center">Scannen</Link><Link href="/kategorien" className="btn-ghost inline-flex items-center">Kategorien</Link></div>
      </div>
    );
  }
  const setPrice = (id: string, str: string) => {
    const parsed = PriceSchema.safeParse(str.trim() === "" ? null : Number(str.replace(",", ".")));
    const next = addToWishlist(id, parsed.success ? parsed.data : null);
    setItems(next.slice().sort((a, b) => a.addedAt.localeCompare(b.addedAt)));
  };
  return (
    <div>
      <ul className="md:grid md:grid-cols-2">
        {items.map((it) => {
          const p = products[it.id];
          return (
            <li key={it.id} className="border-b md:odd:border-r border-ink px-5 py-4 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-4">
                {p?.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imageProxy(p.imageUrl)} alt="" className="h-20 w-20 shrink-0 object-contain border border-ink bg-white" />
                )}
                <span className="serif text-3xl flex-1">{p?.name ?? (loaded ? "Produkt nicht mehr verfügbar" : "Wird geladen …")}</span>
                {p && <span className="num text-xs">{p.brand}</span>}
              </div>
              {!p && loaded && (
                <div className="flex flex-col gap-2 items-start">
                  <p className="text-xs">Dieses Produkt ist nicht mehr in der Datenbank. Nach einem Neustart ohne Datenspeicher gehen gescannte Produkte verloren. Scanne den Code erneut.</p>
                  <button type="button" className="btn-ghost" onClick={() => setItems(removeFromWishlist(it.id))}>Entfernen</button>
                </div>
              )}
              {p && (
                <>
                  <div className="flex flex-wrap items-end gap-4">
                    <label className="flex flex-col gap-1 text-xs">Preis im Laden (€, optional)
                      <input defaultValue={it.price ?? ""} inputMode="decimal" onBlur={(e) => setPrice(it.id, e.target.value)}
                        className="min-h-11 w-40 px-3 border border-ink bg-transparent num text-sm" />
                    </label>
                    <p className="num"><span className={it.price != null ? "best" : ""}>{formatEur(pricePer25gCarbs(p, it.price))}</span> <span className="text-xs">pro 25 g Carbs</span></p>
                  </div>
                  {p.source === "demo" && <p className="text-xs">Demo-Produkt, erfundene Daten.</p>}
                  <div className="flex flex-wrap gap-3">
                    {p.affiliateLinks.map((l, i) => (
                      <Link key={i} href={redirectHref(p.id, i)} rel={AFFILIATE_REL} className="btn-primary inline-flex items-center">
                        Kaufen bei {l.retailer} · Werbung
                      </Link>
                    ))}
                    {!p.affiliateLinks.length && <span className="text-xs self-center">Kein Händlerlink hinterlegt.</span>}
                    <button type="button" className="btn-ghost" onClick={() => setItems(removeFromWishlist(it.id))}>Entfernen</button>
                  </div>
                </>
              )}
            </li>
          );
        })}
      </ul>
      {Object.entries(byCat).filter(([, ids]) => ids.length >= 2).map(([cat, ids]) => (
        <div key={cat} className="p-5 border-b border-ink">
          <Link href={`/vergleich?c=${cat}&${ids.slice(0, 4).map((i) => `p=${encodeURIComponent(i)}`).join("&")}`} className="btn-primary inline-flex items-center">
            {Math.min(ids.length, 4)} Produkte vergleichen · {cat}
          </Link>
        </div>
      ))}
      <p className="p-5 text-xs">Die Merkliste liegt nur in diesem Browser. Links zu Händlern sind Werbung (Affiliate).</p>
    </div>
  );
}
