import Link from "next/link";
import { getRepository } from "@/lib/data/repository";
import { Shell } from "@/components/Chrome";

export const metadata = { title: "Kategorien – Zource" };

export default async function Kategorien() {
  const repo = getRepository();
  const cats = await repo.listCategories();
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
    </Shell>
  );
}
