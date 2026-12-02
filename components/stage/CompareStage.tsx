"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Hover, Reveal, StageProduct } from "./StageScene";

gsap.registerPlugin(ScrollTrigger, useGSAP);
const StageScene = dynamic(() => import("./StageScene"), { ssr: false });

const STEPS: { key: keyof Reveal; label: string }[] = [
  { key: "price", label: "Preis pro 25 g Carbs" },
  { key: "carbs", label: "Kohlenhydrate" },
  { key: "sodium", label: "Natrium" },
  { key: "caffeine", label: "Koffein" },
];

function canUse3D(): boolean {
  try {
    const c = document.createElement("canvas");
    if (!(c.getContext("webgl2") || c.getContext("webgl"))) return false;
  } catch { return false; }
  const weakCpu = (navigator.hardwareConcurrency ?? 8) <= 2;
  const weakMem = ((navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 8) <= 2;
  return !(weakCpu || weakMem);
}

/** Pinned Vergleichsbühne. Ohne WebGL oder auf schwachen Geräten: 2D-Balken (children). */
export function CompareStage({ products, children }: { products: StageProduct[]; children: React.ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const reveal = useRef<Reveal>({ price: 0, carbs: 0, sodium: 0, caffeine: 0 });
  const [mode, setMode] = useState<"warten" | "3d" | "svg">("warten");
  const [still, setStill] = useState(false);
  const [step, setStep] = useState(0);
  const [hover, setHover] = useState<Hover>(null);

  useEffect(() => { setMode(canUse3D() ? "3d" : "svg"); }, []);

  useGSAP(() => {
    if (mode !== "3d") return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      setStill(false);
      const r = reveal.current;
      Object.assign(r, { price: 0, carbs: 0, sodium: 0, caffeine: 0 });
      const tl = gsap.timeline({
        scrollTrigger: { trigger: wrap.current, start: "top top", end: "+=240%", pin: true, scrub: 0.6, anticipatePin: 1,
          onUpdate: (self) => setStep(Math.min(3, Math.floor(self.progress * 4))) },
      });
      STEPS.forEach((s) => tl.to(r, { [s.key]: 1, duration: 1, ease: "power2.out" }));
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      setStill(true);
      Object.assign(reveal.current, { price: 1, carbs: 1, sodium: 1, caffeine: 1 });
      setStep(3);
    });
    return () => mm.revert();
  }, { dependencies: [mode], scope: wrap });

  if (mode !== "3d") return <>{children}</>;
  return (
    <div className="shrink-0 block">
    <div ref={wrap} className="relative h-[100svh] md:h-[88vh] border-b border-ink overflow-hidden">
      <div className="absolute inset-0"><StageScene products={products} reveal={reveal} onHover={setHover} still={still} /></div>
      <div className="absolute top-0 left-0 right-0 px-5 pt-4 pointer-events-none flex items-start justify-between gap-4">
        <p className="serif text-4xl md:text-6xl leading-none" aria-live="polite">{still ? "Alle Werte" : STEPS[step].label}</p>
        <ol className="num text-xs text-right" aria-label="Schritte">
          {STEPS.map((s, i) => <li key={s.key} className={i === step || still ? "best" : ""} style={{ display: "block", marginBottom: 2 }}>{s.label}</li>)}
        </ol>
      </div>
      <div className="absolute bottom-0 left-0 right-0 border-t border-ink bg-bone px-5 py-2 num text-xs flex flex-wrap gap-x-6 gap-y-1 justify-between">
        <span>{hover ? `${hover.product} · ${hover.label}: ${hover.value}` : "Ziehen = drehen · Scrollen/Pinch = zoomen · Säulen berühren = Wert"}</span>
        <span>Säulen je Produkt: Carbs · Natrium · Koffein · hinten rechts Preis pro 25 g Carbs (violett = günstigster)</span>
      </div>
    </div>
    </div>
  );
}
