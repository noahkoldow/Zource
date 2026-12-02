import { notFound } from "next/navigation";
import { getRepository } from "@/lib/data/repository";
import { DEMO_PRICES } from "@/lib/data/seed";
import { pricePer25gCarbs, formatEur } from "@/lib/calc/metrics";
import { Shell } from "@/components/Chrome";
import { CompareForm } from "@/components/CompareForm";
import { FigureCanvas } from "@/components/hero/FigureCanvas";
import { kindFor } from "@/lib/three/shapes";

export const instant = false;

export default async function Kategorie(props: PageProps<"/kategorie/[slug]">) {
  const { slug } = await props.params;
  const repo = getRepository();
  const cat = (await repo.listCategories()).find((c) => c.slug === slug);
  if (!cat) notFound();
  const products = await repo.listProducts(slug);
  const sp = await props.searchParams;
  const pre = [sp.pre ?? ""].flat()[0];
  const preselect = products.some((p) => p.id === pre) ? [pre] : [];
  return (
    <Shell>
      <section className="relative overflow-hidden border-b border-ink min-h-52 md:min-h-64">
        <FigureCanvas kind={kindFor(cat.slug)} color="violet" />
        <div className="relative z-10 pointer-events-none px-5 pt-10 pb-6">
          <h1 className="text-5xl md:text-7xl leading-none">{cat.name}</h1>
          <p className="mt-3 text-sm max-w-[10rem] sm:max-w-xs">{cat.description}</p>
        </div>
      </section>
      <CompareForm category={slug} preselect={preselect} items={products.map((p) => ({ id: p.id, name: p.name, right: `${formatEur(pricePer25gCarbs(p, DEMO_PRICES[p.id] ?? null))} / 25 g` }))} />
    </Shell>
  );
}
