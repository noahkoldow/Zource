import Link from "next/link";

export function Header() {
  return (
    <header className="border-b border-ink px-5 py-4 flex justify-between items-baseline">
      <Link href="/" className="wordmark text-3xl min-h-11 inline-flex items-center">Zource</Link>
      <Link href="/kategorien" className="min-h-11 inline-flex items-center underline underline-offset-4">Kategorien</Link>
    </header>
  );
}

export function FootBar() {
  return (
    <footer className="mt-auto border-t border-ink">
      <nav aria-label="Hauptnavigation" className="grid grid-cols-2 border-b border-ink">
        <Link href="/merkliste" className="min-h-14 flex items-center justify-center border-r border-ink">Merkliste</Link>
        <Link href="/scan" className="min-h-14 flex items-center justify-center row-active">Scan</Link>
      </nav>
      <p className="px-5 py-3 text-xs">
        Produkte mit Quelle „Demo“ sind erfundene Beispieldaten. Gescannte Produkte stammen von Open Food Facts (ODbL).
        {" "}Links zu Händlern sind Werbung (Affiliate), sobald vorhanden.
      </p>
      <p className="px-5 pb-3 text-xs flex gap-5 flex-wrap">
        <Link href="/impressum" className="min-h-11 inline-flex items-center underline underline-offset-4">Impressum</Link>
        <Link href="/daten" className="min-h-11 inline-flex items-center underline underline-offset-4">Open Data</Link>
        <Link href="/datenschutz" className="min-h-11 inline-flex items-center underline underline-offset-4">Datenschutz</Link>
      </p>
    </footer>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl border-x border-ink min-h-screen flex flex-col">
      <Header />
      <main id="inhalt" tabIndex={-1} className="flex-1 flex flex-col outline-none">{children}</main>
      <FootBar />
    </div>
  );
}
