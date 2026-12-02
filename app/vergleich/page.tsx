import Link from "next/link";
import { notFound } from "next/navigation";
import { getRepository } from "@/lib/data/repository";
import { DEMO_PRICES } from "@/lib/data/seed";
import { computeAdvantages } from "@/lib/calc/advantages";
import { NUMERIC, bestIndex, fmt } from "@/lib/features";
import { PriceSchema } from "@/lib/types";
import { imageProxy } from "@/lib/image";
import { Shell } from "@/components/Chrome";
import { BarChart } from "@/components/BarChart";
import { CompareStage } from "@/components/stage/CompareStage";
import type { StageProduct } from "@/components/stage/StageScene";
import { WishButton } from "@/components/WishButton";
import { AFFILIATE_REL, redirectHref } from "@/lib/affiliate";

export const metadata = { title: "Vergleich – Zource" };

const CHARTS = ["price25", "carbsG", "sodiumMg", "caffeineMg"];

export const instant = false;

export default async function Vergleich(props: PageProps<"/vergleich">) {
  const sp = await props.searchParams;
  const ids = [sp.p ?? []].flat().slice(0, 4);
  const repo = getRepository();
  const products = (await Promise.all(ids.map((id) => repo.getProduct(id)))).filter((p) => p != null);
  if (products.length < 2 || new Set(products.map((p) => p.category)).size !== 1) {
    return (
      <Shell>
        <section className="px-5 py-10">
          <h1 className="text-5xl">Vergleich</h1>
          <p className="mt-4">Wähle 2 bis 4 Produkte derselben Kategorie.</p>
          <Link href="/kategorien" className="btn-primary inline-flex items-center mt-6">Zu den Kategorien</Link>
        </section>
      </Shell>
    );
  }
  if (!products.length) notFound();

  // Preis: eigener Wert (price.<id>) hat Vorrang, sonst Demo-Preis. Ungültig/leer = kein Preis.
  const prices: Record<string, number | null> = {};
  const priceSource: Record<string, "eigen" | "demo" | "keiner"> = {};
  for (const p of products) {
    const raw = sp[`price.${p.id}`];
    const str = [raw ?? []].flat()[0];
    if (str !== undefined) {
      const parsed = PriceSchema.safeParse(str.trim() === "" ? null : Number(str.replace(",", ".")));
      prices[p.id] = parsed.success ? parsed.data : null;
      priceSource[p.id] = prices[p.id] == null ? "keiner" : "eigen";
    } else {
      prices[p.id] = DEMO_PRICES[p.id] ?? null;
      priceSource[p.id] = prices[p.id] == null ? "keiner" : "demo";
    }
  }
  const adv = computeAdvantages(products, prices);
  const rows = NUMERIC.map((r) => ({ r, vals: products.map((p) => r.get(p, prices[p.id])) }));

  const price25 = rows.find((x) => x.r.key === "price25")!.vals;
  const bestP = bestIndex(price25, "low");
  const stageProducts: StageProduct[] = products.map((p, i) => ({
    id: p.id, name: p.name, brand: p.brand, category: p.category,
    carbs: p.carbsG, sodium: p.sodiumMg, caffeine: p.caffeineMg, price25: price25[i], bestPrice: i === bestP,
  }));

  return (
    <Shell>
      <section className="px-5 pt-10 pb-6 border-b border-ink">
        <h1 className="text-5xl md:text-7xl leading-none">Vergleich</h1>
      </section>

      <CompareStage products={stageProducts}>
      {CHARTS.map((k) => {
        const row = rows.find((x) => x.r.key === k)!;
        const bi = bestIndex(row.vals, row.r.better ?? (k === "sodiumMg" || k === "caffeineMg" ? null : null));
        return (
          <BarChart key={k} title={row.r.label} unit={row.r.unit} digits={row.r.digits}
            items={products.map((p, i) => ({ id: p.id, label: p.name, value: row.vals[i] }))}
            bestId={bi >= 0 ? products[bi].id : null} />
        );
      })}
      </CompareStage>

      {products.some((p) => p.imageUrl) && <p className="px-5 py-2 text-xs border-b border-ink">Produktfotos: Open Food Facts, Lizenz CC-BY-SA. Nur zur Produktidentifikation.</p>}

      <form method="get" className="px-5 py-4 border-b border-ink">
        {products.map((p) => <input key={p.id} type="hidden" name="p" value={p.id} />)}
        <h2 className="text-3xl mb-3">Preis im Laden</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {products.map((p) => (
            <label key={p.id} className="flex flex-col gap-1 text-xs">
              {p.name} · Packungspreis in € (optional)
              <input name={`price.${p.id}`} inputMode="decimal" defaultValue={prices[p.id] ?? ""} placeholder="leer = ohne Preis"
                className="min-h-11 px-3 border border-ink bg-transparent text-sm num" />
              <span>{priceSource[p.id] === "demo" ? "Demo-Preis" : priceSource[p.id] === "eigen" ? "eigener Preis" : "kein Preis, €-Kennzahlen entfallen"}</span>
            </label>
          ))}
        </div>
        <button type="submit" className="btn-ghost mt-4">Preise übernehmen</button>
      </form>

      <section aria-labelledby="tab" className="overflow-x-auto border-b border-ink">
        <h2 id="tab" className="px-5 pt-5 text-3xl">Gesamt-Matrix</h2>
        <p className="px-5 pb-3 text-xs">Alle Parameter der gewählten Produkte je Portion. „–“ = keine Angabe in der Quelle. Violett = eindeutiger Bestwert. <span className="md:hidden">Tabelle seitlich wischen.</span></p>
        <table className="w-full text-sm num">
          <caption className="sr-only">Gesamt-Matrix aller Parameter der gewählten Produkte je Portion</caption>
          <thead>
            <tr>
              <th scope="col" className="px-3 md:px-5 py-3 text-left border-b border-ink w-28 min-w-28 md:w-56 text-xs md:text-sm sticky left-0 bg-bone z-[1]">Je Portion</th>
              {products.map((p) => <th key={p.id} scope="col" className="px-3 py-3 text-left border-b border-l border-ink serif text-2xl font-normal min-w-40 text-xl md:text-2xl align-top">{p.name}</th>)}
            </tr>
            <tr>
              <th scope="row" lang="de" className="px-3 md:px-5 py-2 text-left font-normal border-b border-ink text-xs md:text-sm sticky left-0 bg-bone z-[1] w-28 min-w-28 md:w-56 overflow-hidden break-words hyphens-auto align-top">Foto</th>
              {products.map((p) => (
                <td key={p.id} className="px-3 py-2 border-b border-l border-ink">
                  {p.imageUrl
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={imageProxy(p.imageUrl)} alt={`Verpackung ${p.name}`} loading="lazy" className="h-28 w-28 object-contain border border-ink bg-white" />
                    : <span className="text-xs">kein Foto</span>}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row" lang="de" className="px-3 md:px-5 py-2 text-left font-normal border-b border-ink text-xs md:text-sm sticky left-0 bg-bone z-[1] w-28 min-w-28 md:w-56 overflow-hidden break-words hyphens-auto align-top">Marke</th>
              {products.map((p) => <td key={p.id} className="px-3 py-2 border-b border-l border-ink">{p.brand}</td>)}
            </tr>
            <tr>
              <th scope="row" lang="de" className="px-3 md:px-5 py-2 text-left font-normal border-b border-ink text-xs md:text-sm sticky left-0 bg-bone z-[1] w-28 min-w-28 md:w-56 overflow-hidden break-words hyphens-auto align-top">Stärken</th>
              {products.map((p) => (
                <td key={p.id} className="px-3 py-2 border-b border-l border-ink align-top text-xs min-w-40">
                  {adv.filter((a) => a.productId === p.id).map((a) => <div key={a.key} className="mb-1.5 leading-snug"><span className="best box-decoration-clone">{a.label}</span></div>) }
                  {!adv.some((a) => a.productId === p.id) && "–"}
                </td>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row" lang="de" className="px-3 md:px-5 py-2 text-left font-normal border-b border-ink text-xs md:text-sm sticky left-0 bg-bone z-[1] w-28 min-w-28 md:w-56 overflow-hidden break-words hyphens-auto align-top">Packungspreis</th>
              {products.map((p) => <td key={p.id} className="px-3 py-2 border-b border-l border-ink whitespace-nowrap">{prices[p.id] == null ? "–" : <>{fmt(prices[p.id], 2)} <span className="text-xs">€ · {priceSource[p.id] === "demo" ? "Demo" : "eigen"}</span></>}</td>)}
            </tr>
            <tr>
              <th scope="row" lang="de" className="px-3 md:px-5 py-2 text-left font-normal border-b border-ink text-xs md:text-sm sticky left-0 bg-bone z-[1] w-28 min-w-28 md:w-56 overflow-hidden break-words hyphens-auto align-top">Portionsgröße</th>
              {products.map((p) => <td key={p.id} className="px-3 py-2 border-b border-l border-ink whitespace-nowrap">{fmt(p.servingSizeG)} <span className="text-xs">g</span></td>)}
            </tr>
            <tr>
              <th scope="row" lang="de" className="px-3 md:px-5 py-2 text-left font-normal border-b border-ink text-xs md:text-sm sticky left-0 bg-bone z-[1] w-28 min-w-28 md:w-56 overflow-hidden break-words hyphens-auto align-top">Portionen je Packung</th>
              {products.map((p) => <td key={p.id} className="px-3 py-2 border-b border-l border-ink">{p.servingsPerPack}</td>)}
            </tr>
            {rows.map(({ r, vals }) => {
              const bi = bestIndex(vals, r.better);
              return (
                <tr key={r.key}>
                  <th scope="row" lang="de" className="px-3 md:px-5 py-2 text-left font-normal border-b border-ink text-xs md:text-sm sticky left-0 bg-bone z-[1] w-28 min-w-28 md:w-56 overflow-hidden break-words hyphens-auto align-top whitespace-nowrap">{r.label}</th>
                  {vals.map((v, i) => (
                    <td key={products[i].id} className="px-3 py-2 border-b border-l border-ink whitespace-nowrap">
                      <span className={i === bi ? "best" : ""}>{fmt(v, r.digits)}</span>{v != null && <span className="text-xs"> {r.unit}</span>}
                    </td>
                  ))}
                </tr>
              );
            })}
            <tr>
              <th scope="row" lang="de" className="px-3 md:px-5 py-2 text-left font-normal border-b border-ink text-xs md:text-sm sticky left-0 bg-bone z-[1] w-28 min-w-28 md:w-56 overflow-hidden break-words hyphens-auto align-top">Vegan</th>
              {products.map((p) => <td key={p.id} className="px-3 py-2 border-b border-l border-ink">{p.vegan == null ? "–" : p.vegan ? "ja" : "nein"}</td>)}
            </tr>
            <tr>
              <th scope="row" lang="de" className="px-3 md:px-5 py-2 text-left font-normal border-b border-ink text-xs md:text-sm sticky left-0 bg-bone z-[1] w-28 min-w-28 md:w-56 overflow-hidden break-words hyphens-auto align-top">Süßungsmittel</th>
              {products.map((p) => <td key={p.id} className="px-3 py-2 border-b border-l border-ink">{p.sweeteners.length ? p.sweeteners.join(", ") : "keine"}</td>)}
            </tr>
            <tr>
              <th scope="row" lang="de" className="px-3 md:px-5 py-2 text-left font-normal border-b border-ink text-xs md:text-sm sticky left-0 bg-bone z-[1] w-28 min-w-28 md:w-56 overflow-hidden break-words hyphens-auto align-top">Herkunft der Zutaten</th>
              {products.map((p) => <td key={p.id} className="px-3 py-2 border-b border-l border-ink">{p.ingredientOrigins.length ? p.ingredientOrigins.map((o) => `${o.ingredient}: ${o.origin}`).join("; ") : "keine Angabe"}</td>)}
            </tr>
            <tr>
              <th scope="row" lang="de" className="px-3 md:px-5 py-2 text-left font-normal border-b border-ink text-xs md:text-sm sticky left-0 bg-bone z-[1] w-28 min-w-28 md:w-56 overflow-hidden break-words hyphens-auto align-top">Datenvollständigkeit</th>
              {products.map((p) => <td key={p.id} className="px-3 py-2 border-b border-l border-ink">{Math.round(p.completeness * 100)} %{p.completeness < 0.75 && <span className="text-xs"> · unvollständig</span>}</td>)}
            </tr>
            <tr>
              <th scope="row" lang="de" className="px-3 md:px-5 py-2 text-left font-normal border-b border-ink text-xs md:text-sm sticky left-0 bg-bone z-[1] w-28 min-w-28 md:w-56 overflow-hidden break-words hyphens-auto align-top">Quelle · Stand</th>
              {products.map((p) => <td key={p.id} className="px-3 py-2 border-b border-l border-ink text-xs">{p.source === "demo" ? "Demo (erfunden)" : p.source === "open_food_facts" ? "Open Food Facts (ODbL)" : p.source} · {p.updatedAt.slice(0, 10)}</td>)}
            </tr>
            <tr>
              <th scope="row" className="px-3 md:px-5 py-3 text-left font-normal border-b border-ink text-xs md:text-sm sticky left-0 bg-bone z-[1] w-28 min-w-28 md:w-56 overflow-hidden break-words hyphens-auto align-top">Merken · Kaufen</th>
              {products.map((p) => (
                <td key={p.id} className="px-3 py-3 border-b border-l border-ink align-top">
                  <div className="flex flex-col gap-2 items-start">
                    <WishButton id={p.id} price={prices[p.id]} />
                    {p.affiliateLinks.map((l, i) => (
                      <Link key={i} href={redirectHref(p.id, i)} rel={AFFILIATE_REL} className="btn-ghost inline-flex items-center whitespace-normal text-left">{l.retailer} · Werbung</Link>
                    ))}
                  </div>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </section>
    </Shell>
  );
}
