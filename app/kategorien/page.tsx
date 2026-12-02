import Link from "next/link";
import { connection } from "next/server";
import { getRepository } from "@/lib/data/repository";
import { DEMO_PRICES } from "@/lib/data/seed";
import { pricePer25gCarbs, formatEur } from "@/lib/calc/metrics";
import { Shell } from "@/components/Chrome";

export const metadata = { title: "Kategorien – Zource" };

export const instant = false;

export default async function Kategorien() {
  await connection();
  const repo = getRepository();
  const cats = await repo.listCategories();
  const all = await repo.listProducts();
  const info = (slug: string) => {
    const ps = all.filter((p) => p.category === slug);
    const prices = ps.map((p) => pricePer25gCarbs(p, DEMO_PRICES[p.id] ?? null)).filter((v): v is number => v != null);
    return { n: ps.length, min: prices.length ? Math.min(...prices) : null, demo: ps.some((p) => p.source === "demo") };
  };
  return (
    <Shell>
      <section className="px-5 pt-10 pb-6 border-b border-ink">
        <h1 className="text-5xl md:text-7xl leading-none">Kategorien</h1>
      </section>
      <ul>
        {cats.map((c) => (
          <li key={c.slug} className="border-b border-ink">
            <Link href={`/kategorie/${c.slug}`} className="px-5 py-4 md:py-7 flex items-baseline justify-between gap-4 hover:bg-ink hover:text-bone min-h-11">
              <span className="serif text-3xl md:text-5xl">{c.name}</span>
              <span className="text-xs max-w-xs text-right flex flex-col gap-1 items-end">
                <span>{c.description}</span>
                <span className="num">{info(c.slug).n} Produkte{info(c.slug).min != null && <> · ab <span className="best">{formatEur(info(c.slug).min)} / 25 g</span>{info(c.slug).demo ? " (Demo)" : ""}</>}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Shell>
  );
}
