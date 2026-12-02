"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { PriceSchema } from "@/lib/types";
import type { ScanResult } from "@/lib/scan/flow";
import { formatEur, pricePer25gCarbs, pricePerServing } from "@/lib/calc/metrics";
import { fmt } from "@/lib/features";
import { addToWishlist } from "@/lib/wishlist";
import { imageProxy } from "@/lib/image";

type Cat = { slug: string; name: string };
type BD = { detect(src: CanvasImageSource): Promise<{ rawValue: string }[]> };

const SOURCE_LABEL: Record<string, string> = { open_food_facts: "Open Food Facts (ODbL)", demo: "Demo (erfunden)", manual: "manuell", gs1: "GS1" };

export function Scanner({ categories }: { categories: Cat[] }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const stopRef = useRef<() => void>(() => {});
  const busy = useRef(false);
  const [cam, setCam] = useState<"aus" | "startet" | "an" | "fehler">("aus");
  const [camMsg, setCamMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [manual, setManual] = useState("");
  const [lastCode, setLastCode] = useState("");
  const resultRef = useRef<HTMLElement>(null);

  const submit = useCallback(async (code: string, category?: string) => {
    if (busy.current) return;
    busy.current = true; setLoading(true); setLastCode(code);
    try {
      const r = await fetch("/api/scan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, category }) });
      setResult((await r.json()) as ScanResult);
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }));
    } catch {
      setResult({ status: "source_unavailable", code, message: "Keine Verbindung zum Server." });
    } finally { busy.current = false; setLoading(false); }
  }, []);

  async function fromPhoto(file: File | undefined) {
    if (!file) return;
    setLoading(true);
    const url = URL.createObjectURL(file);
    try {
      const { BrowserMultiFormatReader } = await import("@zxing/browser");
      const res = await new BrowserMultiFormatReader().decodeFromImageUrl(url);
      setLoading(false);
      await submit(res.getText());
    } catch {
      setLoading(false);
      setResult({ status: "invalid_code" });
    } finally { URL.revokeObjectURL(url); }
  }

  const stopCamera = useCallback(() => { stopRef.current(); stopRef.current = () => {}; setCam("aus"); }, []);
  useEffect(() => () => stopRef.current(), []);

  async function startCamera() {
    setCam("startet"); setCamMsg("");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("Kamera nicht verfügbar (HTTPS erforderlich).");
      const video = videoRef.current!;
      const BDctor = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => BD }).BarcodeDetector;
      if (BDctor) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
        video.srcObject = stream; await video.play();
        const det = new BDctor({ formats: ["ean_13", "ean_8", "upc_a", "upc_e", "qr_code"] });
        let alive = true;
        const loop = async () => {
          if (!alive) return;
          try { const codes = await det.detect(video); if (codes[0]) { navigator.vibrate?.(50); await submit(codes[0].rawValue); } } catch {}
          setTimeout(loop, 250);
        };
        stopRef.current = () => { alive = false; stream.getTracks().forEach((t) => t.stop()); video.srcObject = null; };
        loop();
      } else {
        const { BrowserMultiFormatReader } = await import("@zxing/browser");
        const reader = new BrowserMultiFormatReader();
        const controls = await reader.decodeFromVideoDevice(undefined, video, (res) => { if (res) void submit(res.getText()); });
        stopRef.current = () => controls.stop();
      }
      setCam("an");
    } catch (e) {
      setCam("fehler"); setCamMsg(e instanceof Error ? e.message : "Kamera konnte nicht gestartet werden.");
    }
  }

  return (
    <div className="flex flex-col md:grid md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] flex-1">
      <section aria-label="Kamera" className="border-b md:border-b-0 md:border-r border-ink">
        <div className="relative bg-ink text-bone aspect-[4/3] sm:aspect-[3/4] md:aspect-auto md:h-[min(70vh,640px)] overflow-hidden">
          <video ref={videoRef} playsInline muted className="absolute inset-0 w-full h-full object-cover" aria-label="Kamerabild" />
          <div aria-hidden className="absolute inset-[12%] border border-bone/70">
            {[["top-0 left-0", "border-t-4 border-l-4"], ["top-0 right-0", "border-t-4 border-r-4"], ["bottom-0 left-0", "border-b-4 border-l-4"], ["bottom-0 right-0", "border-b-4 border-r-4"]].map(([pos, b]) => (
              <span key={pos} className={`absolute ${pos} size-8 ${b} border-bone`} />
            ))}
          </div>
          {cam !== "an" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
              <p className="serif text-3xl">{cam === "startet" ? "Kamera startet …" : "Strichcode scannen"}</p>
              {cam === "fehler" && <p role="alert" className="text-sm">{camMsg}</p>}
              {cam !== "startet" && <button type="button" onClick={startCamera} className="btn-primary">Kamera starten</button>}
            </div>
          )}
          {cam !== "an" && cam !== "startet" && (
            <label className="btn-ghost absolute bottom-3 left-3 bg-bone inline-flex items-center cursor-pointer">
              Foto vom Code
              <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => { void fromPhoto(e.target.files?.[0]); e.target.value = ""; }} />
            </label>
          )}
          {cam === "an" && <button type="button" onClick={stopCamera} className="btn-ghost absolute bottom-3 right-3 bg-bone">Kamera aus</button>}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); if (manual.trim()) void submit(manual.trim()); }} className="p-5 flex flex-col gap-2">
          <label htmlFor="ean" className="text-xs">Code eingeben (EAN/GTIN, 8–14 Ziffern, oder GS1-Link)</label>
          <div className="flex gap-2">
            <input id="ean" value={manual} onChange={(e) => setManual(e.target.value)} inputMode="numeric" autoComplete="off"
              className="flex-1 min-h-11 px-3 border border-ink bg-transparent num" placeholder="z. B. 4029679900042" />
            <button type="submit" className="btn-ghost" disabled={loading}>Suchen</button>
          </div>
        </form>
      </section>
      <section ref={resultRef} aria-live="polite" aria-label="Ergebnis" className="min-h-48 scroll-mt-2">
        {loading && <p className="p-5 num">Suche {lastCode} …</p>}
        {!loading && !result && <p className="p-5">Scanne einen Strichcode oder gib ihn ein. Zuerst wird die eigene Datenbank geprüft, dann Open Food Facts.</p>}
        {!loading && result && <ResultView result={result} categories={categories} onCategory={(c) => submit(lastCode, c)} onRetry={() => submit(lastCode)} />}
      </section>
    </div>
  );
}

function ResultView({ result, categories, onCategory, onRetry }: { result: ScanResult; categories: Cat[]; onCategory: (c: string) => void; onRetry: () => void }) {
  const [cat, setCat] = useState("");
  switch (result.status) {
    case "invalid_code":
      return <p role="alert" className="p-5">Ungültiger Code. Erwartet wird eine EAN/GTIN mit gültiger Prüfziffer.</p>;
    case "source_unavailable":
      return (
        <div className="p-5 flex flex-col gap-3">
          <p role="alert">Quelle derzeit nicht erreichbar. {result.message}</p>
          <p className="text-xs">Das ist kein „Produkt unbekannt“. Der Code wurde nicht als fehlend gemeldet.</p>
          <button type="button" className="btn-ghost self-start" onClick={onRetry}>Erneut versuchen</button>
        </div>
      );
    case "not_found":
      return (
        <div className="p-5 flex flex-col gap-3">
          <h2 className="text-3xl">Produkt nicht gefunden</h2>
          <p className="num">{result.code}</p>
          <p>Weder in der eigenen Datenbank noch bei Open Food Facts. Der Code ist als fehlend gemeldet.</p>
          <a href={result.offContributeUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost self-start inline-flex items-center">Produkt bei Open Food Facts ergänzen</a>
        </div>
      );
    case "needs_category":
      return (
        <div className="p-5 flex flex-col gap-3">
          <h2 className="text-3xl">{result.draft.name}</h2>
          <p>Die Kategorie lässt sich aus den Daten nicht ableiten. Bitte wählen.</p>
          <label htmlFor="cat" className="text-xs">Kategorie</label>
          <select id="cat" value={cat} onChange={(e) => setCat(e.target.value)} className="min-h-11 px-3 border border-ink bg-bone">
            <option value="">– wählen –</option>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
          <button type="button" className="btn-primary self-start" disabled={!cat} onClick={() => onCategory(cat)}>Übernehmen</button>
        </div>
      );
    default:
      return <ProductResult product={result.product} incomplete={result.incomplete} missing={result.status === "found_off" ? result.missing : []} fromLocal={result.status === "found_local"} />;
  }
}

function ProductResult({ product: p, incomplete, missing, fromLocal }: { product: Product; incomplete: boolean; missing: string[]; fromLocal: boolean }) {
  const [priceStr, setPriceStr] = useState("");
  const [saved, setSaved] = useState(false);
  const parsed = PriceSchema.safeParse(priceStr.trim() === "" ? null : Number(priceStr.replace(",", ".")));
  const price = parsed.success ? parsed.data : null;
  const priceError = priceStr.trim() !== "" && !parsed.success;
  const rows: [string, string][] = [
    ["Kalorien", `${fmt(p.kcal)} kcal`], ["Kohlenhydrate", `${fmt(p.carbsG, 1)} g`], ["Zucker", `${fmt(p.sugarG, 1)} g`],
    ["Protein", `${fmt(p.proteinG, 1)} g`], ["Fett", `${fmt(p.fatG, 1)} g`], ["Natrium", `${fmt(p.sodiumMg)} mg`], ["Koffein", `${fmt(p.caffeineMg)} mg`],
  ];
  return (
    <div className="flex flex-col">
      <div className="p-5 border-b border-ink">
        {p.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageProxy(p.imageUrl)} alt={`Verpackung ${p.name}`} className="h-36 w-36 object-contain border border-ink bg-white mb-4" />
        )}
        <h2 className="text-4xl leading-none">{p.name}</h2>
        <p className="mt-2 text-xs">{p.brand} · Portion {fmt(p.servingSizeG)} g · {p.servingsPerPack} Portionen/Packung</p>
        <p className="mt-1 text-xs num">Quelle: {SOURCE_LABEL[p.source] ?? p.source} · Stand {p.updatedAt.slice(0, 10)} · {fromLocal ? "aus eigener Datenbank" : "neu gespeichert"}</p>
        {incomplete && (
          <p role="note" className="mt-3 border border-ink px-3 py-2 text-xs">
            Unvollständige Daten ({Math.round(p.completeness * 100)} %).{missing.length ? ` Es fehlt: ${missing.join(", ")}.` : ""} Kennzahlen sind nur eingeschränkt belastbar.
          </p>
        )}
      </div>
      <table className="w-full num text-sm">
        <caption className="sr-only">Nährwerte je Portion</caption>
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k}><th scope="row" className="text-left font-normal px-5 py-2 border-b border-ink">{k}</th><td className="px-5 py-2 border-b border-ink text-right">{v}</td></tr>
          ))}
        </tbody>
      </table>
      <div className="p-5 border-b border-ink flex flex-col gap-2">
        <label htmlFor="price" className="text-xs">Preis im Laden, Packung in € (optional)</label>
        <input id="price" value={priceStr} onChange={(e) => { setPriceStr(e.target.value); setSaved(false); }} inputMode="decimal" aria-invalid={priceError}
          className="min-h-11 px-3 border border-ink bg-transparent num" placeholder="leer = ohne Preis" />
        {priceError && <p role="alert" className="text-xs">Bitte eine positive Zahl eingeben.</p>}
        <dl className="grid grid-cols-2 gap-y-1 num mt-2">
          <dt>pro 25 g Carbs</dt><dd className="text-right"><span className={price != null ? "best" : ""}>{formatEur(pricePer25gCarbs(p, price))}</span></dd>
          <dt>pro Portion</dt><dd className="text-right">{formatEur(pricePerServing(p, price))}</dd>
        </dl>
      </div>
      <div className="p-5 flex flex-wrap gap-3">
        <button type="button" className="btn-primary" disabled={priceError} onClick={() => { addToWishlist(p.id, price); setSaved(true); }}>{saved ? "Gemerkt" : "Zur Merkliste"}</button>
        {saved && <Link href="/merkliste" className="btn-ghost inline-flex items-center">Merkliste öffnen</Link>}
        <Link href={`/kategorie/${p.category}?pre=${encodeURIComponent(p.id)}`} className="btn-ghost inline-flex items-center">Mit anderen vergleichen</Link>
      </div>
    </div>
  );
}
