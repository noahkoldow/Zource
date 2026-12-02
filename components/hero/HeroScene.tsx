"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Edges, OrbitControls } from "@react-three/drei";
import * as THREE from "three";

const INK = "#0e0e0c", BONE = "#ece8df", VIOLET = "#5b2ee0";

/** Harte Schattierung in 3 Stufen statt Verlauf. */
function useToonGradient() {
  const tex = useMemo(() => {
    const t = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 170, 170, 170, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
    t.minFilter = t.magFilter = THREE.NearestFilter;
    t.needsUpdate = true;
    return t;
  }, []);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

/** Gel-Sachet: flacher Beutel mit gezackten Siegelnähten oben und unten. */
function pouchGeometry() {
  const w = 0.55, h = 1.25, teeth = 9, td = 0.07;
  const s = new THREE.Shape();
  s.moveTo(-w, -h);
  for (let i = 0; i <= teeth; i++) s.lineTo(-w + (2 * w * i) / teeth, -h + (i % 2 ? 0 : td));
  s.lineTo(w, h * 0.35); s.lineTo(w * 0.86, h * 0.28); s.lineTo(w, h * 0.2); // Abreißkerbe
  s.lineTo(w, h - td);
  for (let i = teeth; i >= 0; i--) s.lineTo(-w + (2 * w * i) / teeth, h - (i % 2 ? 0 : td));
  s.lineTo(-w, -h);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.04, bevelSegments: 2 });
  g.center();
  return g;
}

function barGeometry() {
  const w = 1.3, h = 0.38, r = 0.08;
  const s = new THREE.Shape();
  s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r);
  s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h);
  s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 2 });
  g.center();
  return g;
}

function bottleGeometry() {
  const pts = [[0, 0], [0.42, 0], [0.45, 0.06], [0.45, 1.5], [0.38, 1.75], [0.18, 1.95], [0.17, 2.1], [0, 2.1]].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(pts, 24);
  g.translate(0, -1.05, 0);
  return g;
}

function Mesh({ geo, color, edge, position, rotation, grad }: { geo: THREE.BufferGeometry; color: string; edge: string; position: [number, number, number]; rotation: [number, number, number]; grad: THREE.Texture }) {
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <mesh geometry={geo} position={position} rotation={rotation}>
      <meshToonMaterial color={color} gradientMap={grad} />
      <Edges threshold={25} color={edge} />
    </mesh>
  );
}

function Sculpture({ still }: { still: boolean }) {
  const group = useRef<THREE.Group>(null);
  const grad = useToonGradient();
  const pouch = useMemo(pouchGeometry, []);
  const pouch2 = useMemo(pouchGeometry, []);
  const bar = useMemo(barGeometry, []);
  const bottle = useMemo(bottleGeometry, []);
  const cap = useMemo(() => new THREE.CylinderGeometry(0.2, 0.2, 0.22, 24).translate(0, 1.2, 0), []);
  useEffect(() => () => cap.dispose(), [cap]);
  useFrame((state, dt) => {
    const g = group.current;
    if (!g || still) return;
    const tx = state.pointer.y * 0.25, ty = state.pointer.x * 0.6 + state.clock.elapsedTime * 0.25;
    g.rotation.x += (tx - g.rotation.x) * Math.min(1, dt * 3);
    g.rotation.y += (ty - g.rotation.y) * Math.min(1, dt * 2);
    g.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.08;
  });
  return (
    <group ref={group} rotation={[0.1, -0.5, 0]}>
      <Mesh geo={pouch} color={VIOLET} edge={INK} position={[-1.1, 0.2, 0]} rotation={[0, 0, 0.18]} grad={grad} />
      <Mesh geo={pouch2} color={BONE} edge={INK} position={[0.35, -0.2, 0.6]} rotation={[0.1, 0.3, -0.25]} grad={grad} />
      <Mesh geo={bar} color={INK} edge={BONE} position={[0.2, -1.55, -0.2]} rotation={[0.25, 0, -0.08]} grad={grad} />
      <group position={[2.0, 0.3, -0.3]} rotation={[0, 0, -0.1]}>
        <Mesh geo={bottle} color={BONE} edge={INK} position={[0, 0, 0]} rotation={[0, 0, 0]} grad={grad} />
        <mesh geometry={cap} position={[0, 0, 0]}>
          <meshToonMaterial color={VIOLET} gradientMap={grad} />
          <Edges threshold={25} color={INK} />
        </mesh>
      </group>
    </group>
  );
}

export default function HeroScene({ still }: { still: boolean }) {
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 7.5], fov: 34 }} frameloop={still ? "demand" : "always"} gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}>
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} />
      <Sculpture still={still} />
      <OrbitControls enableZoom={false} enablePan={false} rotateSpeed={0.7} minPolarAngle={Math.PI / 3} maxPolarAngle={(Math.PI * 2) / 3} />
    </Canvas>
  );
}
