"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Edges, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { KIND_HEIGHT, kindFor, labelTexture, makeGeometry, toonGradient } from "@/lib/three/shapes";
import { imageProxy } from "@/lib/image";

export type StageProduct = {
  id: string; name: string; brand: string; category: string; imageUrl: string | null;
  carbs: number | null; sodium: number | null; caffeine: number | null; price25: number | null; bestPrice: boolean;
};
export type Reveal = { price: number; carbs: number; sodium: number; caffeine: number };
export type Hover = { product: string; label: string; value: string } | null;

const INK = "#0e0e0c", BONE = "#ece8df", VIOLET = "#5b2ee0", BAR_H = 3;

function ProductModel({ p, grad, y }: { p: StageProduct; grad: THREE.Texture; y: number }) {
  const kind = kindFor(p.category);
  const geo = useMemo(() => makeGeometry(kind), [kind]);
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  useEffect(() => () => geo.dispose(), [geo]);
  useEffect(() => {
    let alive = true, own: THREE.Texture | null = null;
    const fallback = () => { if (alive) { own = labelTexture(p.name, p.brand); setTex(own); } };
    if (!p.imageUrl) { fallback(); return () => { alive = false; own?.dispose(); }; }
    new THREE.TextureLoader().load(imageProxy(p.imageUrl), (t) => { if (!alive) return t.dispose(); t.colorSpace = THREE.SRGBColorSpace; own = t; setTex(t); }, undefined, fallback);
    return () => { alive = false; own?.dispose(); };
  }, [p.imageUrl, p.name, p.brand]);
  const scale = 0.8;
  return (
    <mesh geometry={geo} position={[0, y + (KIND_HEIGHT[kind] * scale) / 2, 0.55]} scale={scale}>
      <meshToonMaterial key={tex?.uuid ?? "ohne-textur"} color={tex ? "#ffffff" : BONE} map={tex} gradientMap={grad} />
      <Edges threshold={25} color={INK} />
    </mesh>
  );
}

function Bar({ x, z, value, max, reveal, color, edge, label, product, unit, onHover }: {
  x: number; z: number; value: number | null; max: number; reveal: React.RefObject<Reveal>; color: string; edge: string;
  label: keyof Reveal; product: StageProduct; unit: string; onHover: (h: Hover) => void;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const geo = useMemo(() => new THREE.BoxGeometry(0.34, 1, 0.34).translate(0, 0.5, 0), []);
  useEffect(() => () => geo.dispose(), [geo]);
  const target = value != null && max > 0 ? (value / max) * BAR_H : 0;
  useFrame(() => {
    const m = ref.current; if (!m) return;
    m.scale.y = Math.max(0.001, target * reveal.current[label]);
    m.visible = reveal.current[label] > 0.001 && target > 0;
  });
  const names = { price: "Preis pro 25 g Carbs", carbs: "Kohlenhydrate", sodium: "Natrium", caffeine: "Koffein" };
  return (
    <mesh ref={ref} geometry={geo} position={[x, 0.1, z]}
      onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = "pointer"; onHover({ product: product.name, label: names[label], value: value == null ? "–" : `${new Intl.NumberFormat("de-DE", { maximumFractionDigits: label === "price" ? 2 : 0 }).format(value)} ${unit}` }); }}
      onPointerOut={() => { document.body.style.cursor = ""; onHover(null); }}>
      <meshToonMaterial color={color} />
      <Edges threshold={25} color={edge} />
    </mesh>
  );
}

function Scene({ products, reveal, onHover }: { products: StageProduct[]; reveal: React.RefObject<Reveal>; onHover: (h: Hover) => void }) {
  const grad = useMemo(toonGradient, []);
  useEffect(() => () => grad.dispose(), [grad]);
  const podium = useMemo(() => new THREE.BoxGeometry(2.3, 0.1, 1.9), []);
  useEffect(() => () => podium.dispose(), [podium]);
  const max = (f: (p: StageProduct) => number | null) => Math.max(0, ...products.map((p) => f(p) ?? 0));
  const mC = max((p) => p.carbs), mS = max((p) => p.sodium), mK = max((p) => p.caffeine), mP = max((p) => p.price25);
  const gap = 2.7;
  return (
    <>
      <ambientLight intensity={1.1} />
      <directionalLight position={[4, 6, 5]} intensity={2.2} />
      {products.map((p, i) => {
        const x = (i - (products.length - 1) / 2) * gap;
        return (
          <group key={p.id} position={[x, 0, 0]}>
            <mesh geometry={podium}><meshToonMaterial color={BONE} gradientMap={grad} /><Edges color={INK} /></mesh>
            <ProductModel p={p} grad={grad} y={0.05} />
            <Bar x={-0.8} z={-0.55} value={p.carbs} max={mC} reveal={reveal} color={INK} edge={BONE} label="carbs" product={p} unit="g" onHover={onHover} />
            <Bar x={-0.4} z={-0.55} value={p.sodium} max={mS} reveal={reveal} color={BONE} edge={INK} label="sodium" product={p} unit="mg" onHover={onHover} />
            <Bar x={0} z={-0.55} value={p.caffeine} max={mK} reveal={reveal} color={INK} edge={BONE} label="caffeine" product={p} unit="mg" onHover={onHover} />
            <Bar x={0.8} z={-0.55} value={p.price25} max={mP} reveal={reveal} color={p.bestPrice ? VIOLET : INK} edge={p.bestPrice ? INK : BONE} label="price" product={p} unit="€" onHover={onHover} />
          </group>
        );
      })}
    </>
  );
}

export default function StageScene({ products, reveal, onHover, still }: { products: StageProduct[]; reveal: React.RefObject<Reveal>; onHover: (h: Hover) => void; still: boolean }) {
  // Kamera so weit zurück, dass alle Podeste in die Breite passen (Hochformat braucht mehr Abstand).
  const fov = 34;
  const aspect = typeof window === "undefined" ? 1 : window.innerWidth / Math.max(1, window.innerHeight * 0.9);
  const width = products.length * 2.7 + 0.2;
  const z = Math.max(10, width / 2 / (Math.tan((fov / 2) * (Math.PI / 180)) * Math.min(aspect, 2)));
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, z * 0.3, z], fov }} frameloop={still ? "demand" : "always"}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}>
      <Scene products={products} reveal={reveal} onHover={onHover} />
      <OrbitControls target={[0, 1.4, 0]} enablePan={false} minDistance={6} maxDistance={70} minPolarAngle={0.5} maxPolarAngle={1.5} />
    </Canvas>
  );
}
