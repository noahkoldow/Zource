import Link from "next/link";
import { connection } from "next/server";
import { getRepository } from "@/lib/data/repository";
import { DEMO_PRICES } from "@/lib/data/seed";
import { pricePer25gCarbs, formatEur } from "@/lib/calc/metrics";
import { Shell } from "@/components/Chrome";
import { Hero3D } from "@/components/hero/Hero3D";

export const instant = false;

export default async function Home() {
  await connection(); // Fotos gescannter Produkte erst zur Laufzeit bekannt
  const repo = getRepository();
  const cats = await repo.listCategories();
  const products = await repo.listProducts();
  const photos = products.filter((p) => p.imageUrl).slice(0, 2).map((p) => ({ url: p.imageUrl ?? null, name: p.name, brand: p.brand }));
  const counts = Object.fromEntries(cats.map((c) => [c.slug, products.filter((p) => p.category === c.slug).length]));
  const ranked = products
    .map((p) => ({ p, v: pricePer25gCarbs(p, DEMO_PRICES[p.id] ?? null) }))
    .filter((x): x is { p: typeof x.p; v: number } => x.v != null && (x.p.carbsG ?? 0) >= 15)
    .sort((a, b) => a.v - b.v);

  return (
    <Shell>
      <section className="relative border-b border-ink overflow-hidden min-h-[40rem] md:min-h-[640px]">
        <Hero3D photos={photos} />
        <div className="relative z-10 pointer-events-none px-5 pt-14 pb-10 md:pt-28">
          <h1 className="text-6xl md:text-8xl lg:text-9xl leading-[0.92] max-w-3xl">Was kostet dein Carb?</h1>
          <p className="mt-6 max-w-md">Preis pro 25 g Kohlenhydrate, Nährwerte und Herkunft von Sporternährung im direkten Vergleich.</p>
        </div>
      </section>
      <section className="grid md:grid-cols-[1fr_2fr]">
        <ul className="border-b md:border-b-0 md:border-r border-ink" aria-label="Kategorien">
          {cats.map((c, i) => (
            <li key={c.slug} className="border-b border-ink last:border-b-0">
              <Link href={`/kategorie/${c.slug}`} className={`px-5 min-h-12 flex items-center justify-between ${i === 0 ? "row-active" : "hover:bg-ink hover:text-bone"}`}>
                <span className="serif text-2xl">{c.name}</span>
                <span className="num text-xs">{counts[c.slug]}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div>
          <h2 className="px-5 pt-4 text-xs num">Günstigste Carbs · Demo-Preise</h2>
          <ol>
            {ranked.map(({ p, v }, i) => (
              <li key={p.id} className="border-b border-ink last:border-b-0 px-5 py-3 flex items-baseline justify-between gap-4">
                <span className="serif text-2xl">{p.name}</span>
                <span className={`num whitespace-nowrap ${i === 0 ? "best" : ""}`}>{formatEur(v)} / 25 g</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </Shell>
  );
}
