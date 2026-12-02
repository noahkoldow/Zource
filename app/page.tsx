import { getRepository } from "@/lib/data/repository";
import { DEMO_PRICES } from "@/lib/data/seed";
import { pricePer25gCarbs, formatEur } from "@/lib/calc/metrics";

export default async function Home() {
  const repo = getRepository();
  const cats = await repo.listCategories();
  const products = await repo.listProducts();
  const ranked = products
    .map((p) => ({ p, v: pricePer25gCarbs(p, DEMO_PRICES[p.id] ?? null) }))
    .filter((x): x is { p: typeof x.p; v: number } => x.v != null && (x.p.carbsG ?? 0) >= 15)
    .sort((a, b) => a.v - b.v);

  return (
    <main className="mx-auto max-w-5xl border-x border-ink min-h-screen flex flex-col">
      <header className="border-b border-ink px-5 py-4 flex justify-between items-baseline">
        <span className="wordmark text-3xl">Zource</span>
        <span className="num text-xs">Phase 1 · Demo-Daten</span>
      </header>
      <section className="px-5 pt-16 pb-10 border-b border-ink">
        <h1 className="text-6xl md:text-8xl leading-[0.95] max-w-3xl">Was kostet dein Carb?</h1>
      </section>
      <section className="grid md:grid-cols-[1fr_2fr] flex-1">
        <ul className="border-b md:border-b-0 md:border-r border-ink">
          {cats.map((c, i) => (
            <li key={c.slug} className={`border-b border-ink last:border-b-0 px-5 min-h-11 flex items-center ${i === 0 ? "row-active" : ""}`}>
              {c.name}
            </li>
          ))}
        </ul>
        <ol>
          {ranked.map(({ p, v }, i) => (
            <li key={p.id} className="border-b border-ink px-5 py-3 flex items-baseline justify-between gap-4">
              <span className="serif text-2xl">{p.name}</span>
              <span className={`num ${i === 0 ? "best" : ""}`}>{formatEur(v)} / 25 g Carbs</span>
            </li>
          ))}
        </ol>
      </section>
      <footer className="border-t border-ink px-5 py-3 text-xs">
        Alle Produkte und Preise sind erfundene Demo-Daten. Keine realen Werte.
      </footer>
    </main>
  );
}
