"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

function webglOk(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch { return false; }
}

/** 2D-Fallback: gleicher Sachet-Umriss als SVG. */
function Fallback() {
  const teeth = Array.from({ length: 10 }, (_, i) => `${20 + i * 16},${i % 2 ? 14 : 4}`).join(" ");
  const bottom = Array.from({ length: 10 }, (_, i) => `${20 + i * 16},${i % 2 ? 196 : 186}`).join(" ");
  return (
    <svg viewBox="0 0 184 200" role="img" aria-label="Gel-Sachet, Illustration" className="h-full w-full p-8">
      <polygon points={`${teeth} 164,196 ${bottom.split(" ").reverse().join(" ")}`} fill="#5b2ee0" stroke="#0e0e0c" strokeWidth="2" />
    </svg>
  );
}

export function Hero3D() {
  const [mode, setMode] = useState<"warten" | "3d" | "still" | "svg">("warten");
  useEffect(() => {
    const weak = (navigator.hardwareConcurrency ?? 8) <= 2 || ((navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 8) <= 2;
    if (!webglOk() || weak) return setMode("svg");
    setMode(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "still" : "3d");
  }, []);
  return (
    <div className="h-full w-full" aria-hidden={mode === "3d" || mode === "still"}>
      {mode === "svg" && <Fallback />}
      {(mode === "3d" || mode === "still") && <HeroScene still={mode === "still"} />}
    </div>
  );
}
