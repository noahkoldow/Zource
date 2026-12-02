"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Photo } from "./Figure";

gsap.registerPlugin(ScrollTrigger, useGSAP);
const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

function webglOk(): boolean {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; }
}

/** 2D-Fallback: Sachet-Umriss als SVG. */
function Fallback() {
  const top = Array.from({ length: 10 }, (_, i) => `${20 + i * 16},${i % 2 ? 14 : 4}`).join(" ");
  const bottom = Array.from({ length: 10 }, (_, i) => `${20 + i * 16},${i % 2 ? 196 : 186}`).reverse().join(" ");
  return (
    <svg viewBox="0 0 184 200" role="img" aria-label="Gel-Sachet, Illustration" className="absolute right-6 bottom-4 h-3/4 w-auto opacity-90">
      <polygon points={`${top} 164,196 ${bottom}`} fill="#5b2ee0" stroke="#0e0e0c" strokeWidth="2" />
    </svg>
  );
}

/** Dekorative 3D-Figuren hinter dem Inhalt. Rein ästhetisch, keine Daten. */
export function Hero3D({ photos = [] }: { photos?: Photo[] }) {
  const box = useRef<HTMLDivElement>(null);
  const progress = useRef({ v: 0 });
  const [mode, setMode] = useState<"warten" | "3d" | "still" | "svg">("warten");
  useEffect(() => {
    const weak = (navigator.hardwareConcurrency ?? 8) <= 2 || ((navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 8) <= 2;
    if (!webglOk() || weak) return setMode("svg");
    setMode(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "still" : "3d");
  }, []);
  useGSAP(() => {
    if (mode !== "3d") return;
    const st = ScrollTrigger.create({ trigger: box.current, start: "top top", end: "bottom top", scrub: true, onUpdate: (s) => { progress.current.v = s.progress; } });
    return () => st.kill();
  }, { dependencies: [mode], scope: box });
  return (
    <div ref={box} className="absolute inset-0" aria-hidden={mode !== "svg"}>
      {mode === "svg" && <Fallback />}
      {(mode === "3d" || mode === "still") && <HeroScene still={mode === "still"} progress={progress} photos={photos} />}
    </div>
  );
}
