import { Shell } from "@/components/Chrome";

export const metadata = { title: "Impressum – Zource" };

export default function Page() {
  return (
    <Shell>
      <section className="px-5 pt-10 pb-6 border-b border-ink"><h1 className="text-5xl md:text-7xl leading-none">Impressum</h1></section>
      <section className="px-5 py-6 flex flex-col gap-4 max-w-2xl">
        <p role="note" className="border border-ink px-3 py-2 text-xs">PLATZHALTER. Kein rechtsgültiges Impressum. Vor dem Livegang juristisch erstellen oder prüfen lassen.</p>
        <p>Angaben gemäß § 5 DDG: [Name, Anschrift, Kontakt, ggf. Umsatzsteuer-ID, Verantwortlicher für Inhalte].</p>
        <p>Werbehinweis: Zource enthält Affiliate-Links. Sie sind als „Werbung“ gekennzeichnet.</p>
      </section>
    </Shell>
  );
}
