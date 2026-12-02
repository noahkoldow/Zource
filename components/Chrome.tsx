import Link from "next/link";

export function Header() {
  return (
    <header className="border-b border-ink px-5 py-4 flex justify-between items-baseline">
      <Link href="/" className="wordmark text-3xl">Zource</Link>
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
        Phase 2 · Alle Produkte und Preise sind erfundene Demo-Daten. Links zu Händlern sind Werbung (Affiliate), sobald vorhanden.
        {" "}Daten von Open Food Facts (ODbL), sobald importiert.
      </p>
    </footer>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-5xl border-x border-ink min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 flex flex-col">{children}</main>
      <FootBar />
    </div>
  );
}
