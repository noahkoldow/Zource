import { Shell } from "@/components/Chrome";
import { FigureCanvas } from "@/components/hero/FigureCanvas";
import { Scanner } from "@/components/Scanner";
import { getRepository } from "@/lib/data/repository";

export const metadata = { title: "Scan – Zource" };

export default async function ScanPage() {
  const cats = (await getRepository().listCategories()).map((c) => ({ slug: c.slug, name: c.name }));
  return (
    <Shell>
      <section className="relative overflow-hidden px-5 pt-8 pb-5 border-b border-ink min-h-36">
        <FigureCanvas kind="jar" color="ink" />
        <div className="relative z-10 pointer-events-none"><h1 className="text-5xl md:text-6xl leading-none">Scan</h1></div>
      </section>
      <Scanner categories={cats} />
    </Shell>
  );
}
