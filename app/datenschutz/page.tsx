import { Shell } from "@/components/Chrome";

export const metadata = { title: "Datenschutz – Zource" };

export default function Page() {
  return (
    <Shell>
      <section className="px-5 pt-10 pb-6 border-b border-ink"><h1 className="text-5xl md:text-7xl leading-none">Datenschutz</h1></section>
      <section className="px-5 py-6 flex flex-col gap-4 max-w-2xl">
        <p role="note" className="border border-ink px-3 py-2 text-xs">PLATZHALTER. Keine rechtsgültige Datenschutzerklärung. Vor dem Livegang juristisch erstellen oder prüfen lassen.</p>
        <p>Verantwortlicher: [Name, Anschrift, Kontakt].</p>
        <p>Die Merkliste wird nur lokal im Browser gespeichert (localStorage). Beim Scan werden Strichcodes an den Server und an Open Food Facts gesendet. Es werden derzeit keine Tracking- oder Analyse-Dienste genutzt, daher ist kein Cookie-Banner vorgesehen. Beim Einsatz von Tracking ist das anzupassen.</p>
        <p>Der Kamerazugriff erfolgt nur nach Zustimmung im Browser. Kamerabilder werden nicht gespeichert.</p>
      </section>
    </Shell>
  );
}
