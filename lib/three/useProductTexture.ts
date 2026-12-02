"use client";

import { useEffect, useState } from "react";
import * as THREE from "three";
import { imageProxy } from "../image";
import { labelTexture } from "./shapes";

/** Foto (über /api/img) oder generiertes Etikett. null, solange nicht bereit oder deaktiviert. */
export function useProductTexture(enabled: boolean, imageUrl: string | null | undefined, name: string, brand: string): THREE.Texture | null {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let alive = true, own: THREE.Texture | null = null;
    const fallback = () => { if (alive) { own = labelTexture(name, brand); setTex(own); } };
    if (!imageUrl) { fallback(); return () => { alive = false; own?.dispose(); setTex(null); }; }
    new THREE.TextureLoader().load(imageProxy(imageUrl), (t) => { if (!alive) return t.dispose(); t.colorSpace = THREE.SRGBColorSpace; own = t; setTex(t); }, undefined, fallback);
    return () => { alive = false; own?.dispose(); setTex(null); };
  }, [enabled, imageUrl, name, brand]);
  return tex;
}
