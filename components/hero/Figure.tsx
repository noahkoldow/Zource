"use client";

import { useEffect, useMemo } from "react";
import { Edges } from "@react-three/drei";
import * as THREE from "three";
import { makeGeometry, toonGradient, type Kind } from "@/lib/three/shapes";
import { useProductTexture } from "@/lib/three/useProductTexture";

export const INK = "#0e0e0c", BONE = "#ece8df", VIOLET = "#5b2ee0";
export type Photo = { url: string | null; name: string; brand: string };

/** Dekorative Figur: generische Verpackungsform, flach schattiert, optional mit Produktfoto als Etikett. */
export function Figure({ kind, color, edge, photo, grad }: { kind: Kind; color: string; edge: string; photo?: Photo | null; grad: THREE.Texture }) {
  const geo = useMemo(() => makeGeometry(kind), [kind]);
  useEffect(() => () => geo.dispose(), [geo]);
  const tex = useProductTexture(!!photo, photo?.url, photo?.name ?? "", photo?.brand ?? "");
  return (
    <mesh geometry={geo}>
      <meshToonMaterial key={tex?.uuid ?? "flach"} color={tex ? "#ffffff" : color} map={tex} gradientMap={grad} />
      <Edges threshold={25} color={edge} />
    </mesh>
  );
}

export function useGrad() {
  const g = useMemo(toonGradient, []);
  useEffect(() => () => g.dispose(), [g]);
  return g;
}
