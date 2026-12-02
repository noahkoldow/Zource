import Link from "next/link";
import { getRepository } from "@/lib/data/repository";
import { AFFILIATE_REL, resolveAffiliate } from "@/lib/affiliate";
import { Shell } from "@/components/Chrome";

export const instant = false;
export const metadata = { title: "Weiterleitung – Zource", robots: { index: false } };

export default async function Weiter(props: PageProps<"/weiter">) {
  const sp = await props.searchParams;
  const pid = [sp.p ?? ""].flat()[0];
  const idx = Number([sp.r ?? "0"].flat()[0]);
  const product = pid ? await getRepository().getProduct(pid) : null;
  const link = resolveAffiliate(product, idx);

  if (!product || !link) {
    return (
      <Shell>
        <section className="px-5 py-10 flex flex-col gap-4">
          <h1 className="text-5xl">Kein Händlerlink</h1>
          <p>Für dieses Produkt ist kein Händlerlink hinterlegt.</p>
          <Link href="/merkliste" className="btn-ghost self-start inline-flex items-center">Zur Merkliste</Link>
        </section>
      </Shell>
    );
  }
  const host = new URL(link.url).hostname;
  return (
    <Shell>
      <section className="px-5 pt-10 pb-6 border-b border-ink">
        <p className="num text-xs mb-3">Werbung · Affiliate-Link</p>
        <h1 className="text-5xl md:text-7xl leading-none">Du verlässt Zource</h1>
      </section>
      <dl className="num text-sm">
        {[["Produkt", product.name], ["Händler", link.retailer], ["Ziel", host], ["Programm", link.program]].map(([k, v]) => (
          <div key={k} className="grid grid-cols-[8rem_1fr] border-b border-ink">
            <dt className="px-5 py-3 border-r border-ink">{k}</dt><dd className="px-5 py-3 break-words">{v}</dd>
          </div>
        ))}
      </dl>
      <section className="px-5 py-6 border-b border-ink flex flex-col gap-3">
        <p>Dies ist ein Werbelink. Wenn du über diesen Link kaufst, erhält Zource möglicherweise eine Provision. Für dich ändert sich der Preis nicht. Die Vergleichswerte in Zource hängen nicht von Provisionen ab.</p>
        <p className="text-xs">Hinweis: Preise und Verfügbarkeit gelten beim Händler. Kennzeichnungstext rechtlich prüfen lassen.</p>
      </section>
      <div className="p-5 flex flex-wrap gap-3">
        <a href={link.url} target="_blank" rel={AFFILIATE_REL} className="btn-primary inline-flex items-center">Weiter zum Händler (Werbung)</a>
        <Link href="/merkliste" className="btn-ghost inline-flex items-center">Zurück</Link>
      </div>
    </Shell>
  );
}
