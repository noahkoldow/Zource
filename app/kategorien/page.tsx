import Link from "next/link";
import { getRepository } from "@/lib/data/repository";
import { FEATURE_LABELS, fmt } from "@/lib/features";
import { Shell } from "@/components/Chrome";
import type { Product } from "@/lib/types";

export const metadata = { title: "Kategorien – Zource" };

function cell(key: string, prods: Product[]): string {
  if (key === "vegan") {
    const known = prods.filter((p) => p.vegan != null);
    return known.length ? `${known.filter((p) => p.vegan).length} von ${known.length}` : "–";
  }
  if (key === "sweeteners") {
    const set = new Set(prods.flatMap((p) => p.sweeteners));
    return set.size ? [...set].join(", ") : "keine";
  }
  const vals = prods.map((p) => p[key as keyof Product] as number | null).filter((v): v is number => v != null);
  if (!vals.length) return "–";
  const lo = Math.min(...vals), hi = Math.max(...vals);
  return lo === hi ? fmt(lo) : `${fmt(lo)}–${fmt(hi)}`;
}

export default async function Kategorien() {
  const repo = getRepository();
  const cats = await repo.listCategories();
  const all = await repo.listProducts();
  const keys = Object.keys(FEATURE_LABELS);
  return (
    <Shell>
      <section className="px-5 pt-10 pb-6 border-b border-ink">
        <h1 className="text-5xl md:text-7xl leading-none">Kategorien</h1>
      </section>
      <ul>
        {cats.map((c) => (
          <li key={c.slug} className="border-b border-ink">
            <Link href={`/kategorie/${c.slug}`} className="px-5 py-4 flex items-baseline justify-between gap-4 hover:bg-ink hover:text-bone">
              <span className="serif text-3xl">{c.name}</span>
              <span className="text-xs max-w-xs text-right">{c.description}</span>
            </Link>
          </li>
        ))}
      </ul>
      <section aria-labelledby="matrix" className="border-b border-ink">
        <h2 id="matrix" className="px-5 pt-6 text-3xl">Gesamt-Matrix</h2>
        <p className="px-5 pb-3 text-xs">Wertebereiche je Portion (min–max) der enthaltenen Produkte. „–“ = Merkmal gehört nicht zur Kategorie.</p>
        <div className="overflow-x-auto">
          <table className="w-full border-t border-ink text-sm num">
            <thead>
              <tr>
                <th scope="col" className="text-left px-5 py-2 border-b border-ink">Merkmal</th>
                {cats.map((c) => <th key={c.slug} scope="col" className="text-left px-3 py-2 border-b border-l border-ink">{c.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {keys.map((k) => (
                <tr key={k}>
                  <th scope="row" className="text-left font-normal px-5 py-2 border-b border-ink whitespace-nowrap">
                    {FEATURE_LABELS[k].label}{FEATURE_LABELS[k].unit && <span> ({FEATURE_LABELS[k].unit})</span>}
                  </th>
                  {cats.map((c) => (
                    <td key={c.slug} className="px-3 py-2 border-b border-l border-ink whitespace-nowrap">
                      {c.features.includes(k) ? cell(k, all.filter((p) => p.category === c.slug)) : "–"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </Shell>
  );
}
