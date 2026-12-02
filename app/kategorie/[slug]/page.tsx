import { notFound } from "next/navigation";
import { getRepository } from "@/lib/data/repository";
import { DEMO_PRICES } from "@/lib/data/seed";
import { pricePer25gCarbs, formatEur } from "@/lib/calc/metrics";
import { Shell } from "@/components/Chrome";
import { FigureCanvas } from "@/components/hero/FigureCanvas";
import { kindFor } from "@/lib/three/shapes";

export const instant = false;

export default async function Kategorie(props: PageProps<"/kategorie/[slug]">) {
  const { slug } = await props.params;
  const repo = getRepository();
  const cat = (await repo.listCategories()).find((c) => c.slug === slug);
  if (!cat) notFound();
  const products = await repo.listProducts(slug);
  return (
    <Shell>
      <section className="relative overflow-hidden border-b border-ink min-h-52 md:min-h-64">
        <FigureCanvas kind={kindFor(cat.slug)} color="violet" />
        <div className="relative z-10 pointer-events-none px-5 pt-10 pb-6">
          <h1 className="text-5xl md:text-7xl leading-none">{cat.name}</h1>
          <p className="mt-3 text-sm max-w-[10rem] sm:max-w-xs">{cat.description}</p>
        </div>
      </section>
      <form action="/vergleich" method="get" className="flex-1 flex flex-col">
        <input type="hidden" name="c" value={slug} />
        <fieldset className="flex-1">
          <legend className="px-5 py-3 text-xs w-full border-b border-ink">Wähle 2 bis 4 Produkte</legend>
          {products.map((p) => (
            <label key={p.id} className="flex items-center gap-4 px-5 min-h-16 border-b border-ink cursor-pointer has-[:checked]:bg-ink has-[:checked]:text-bone">
              <input type="checkbox" name="p" value={p.id} className="size-5 accent-[#5b2ee0]" />
              <span className="serif text-2xl flex-1">{p.name}</span>
              <span className="num text-xs">{formatEur(pricePer25gCarbs(p, DEMO_PRICES[p.id] ?? null))} / 25 g</span>
            </label>
          ))}
        </fieldset>
        <div className="p-5 border-b border-ink">
          <button type="submit" className="btn-primary">Vergleichen</button>
        </div>
      </form>
    </Shell>
  );
}
