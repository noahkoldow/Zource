"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Edges, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { barGeometry, bottleGeometry, pouchGeometry } from "@/lib/three/shapes";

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
