import { Shell } from "@/components/Chrome";
import { LICENSE } from "@/lib/export";

export const metadata = { title: "Open Data – Zource" };

export default function Page() {
  return (
    <Shell>
      <section className="px-5 pt-10 pb-6 border-b border-ink"><h1 className="text-5xl md:text-7xl leading-none">Open Data</h1></section>
      <section className="px-5 py-6 flex flex-col gap-4 max-w-2xl">
        <p>Zource veröffentlicht seine Produktdatenbank als Open Data. Jeder Datensatz nennt seine Quelle (<span className="num">source</span>), Vollständigkeit und Stand.</p>
        <p>{LICENSE.attribution}</p>
        <p className="text-xs">Lizenz: <a className="underline underline-offset-4" href={LICENSE.url} rel="noopener noreferrer" target="_blank">{LICENSE.name}</a>. {LICENSE.notice}</p>
        <p role="note" className="border border-ink px-3 py-2 text-xs">Die Lizenzlage (ODbL Share-Alike, Produktfotos CC-BY-SA, Marken) juristisch prüfen lassen.</p>
        <div className="flex gap-3 flex-wrap">
          <a href="/api/export?format=json" className="btn-primary inline-flex items-center">JSON laden</a>
          <a href="/api/export?format=csv" className="btn-ghost inline-flex items-center">CSV laden</a>
        </div>
      </section>
    </Shell>
  );
}
