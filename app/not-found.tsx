import Link from "next/link";
import { Shell } from "@/components/Chrome";

export default function NotFound() {
  return (
    <Shell>
      <section className="px-5 pt-16 pb-10 flex flex-col gap-5">
        <p className="num text-xs">Fehler 404</p>
        <h1 className="text-6xl md:text-8xl leading-none">Seite nicht gefunden</h1>
        <div className="flex gap-3 flex-wrap">
          <Link href="/" className="btn-primary inline-flex items-center">Zur Startseite</Link>
          <Link href="/kategorien" className="btn-ghost inline-flex items-center">Kategorien</Link>
        </div>
      </section>
    </Shell>
  );
}
