"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { Kind } from "@/lib/three/shapes";
import { canUse3D, whenIdle } from "@/lib/three/support";

const Inner = dynamic(() => import("./FigureInner"), { ssr: false });

/** Einzelne dekorative Figur (z. B. Kategorie-Kopf). Entfällt ohne WebGL. */
export function FigureCanvas({ kind, color = "violet" }: { kind: Kind; color?: "violet" | "bone" | "ink" }) {
  const [ok, setOk] = useState(false);
  const [still, setStill] = useState(false);
  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (!canUse3D()) return;
    return whenIdle(() => setOk(true));
  }, []);
  if (!ok) return null;
  return <div aria-hidden className="absolute inset-y-0 right-0 w-2/5 md:w-1/2"><Inner kind={kind} color={color} still={still} /></div>;
}
