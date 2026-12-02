"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Kind } from "@/lib/three/shapes";
import { BONE, Figure, INK, VIOLET, useGrad } from "./Figure";

function Spin({ kind, color, still }: { kind: Kind; color: string; still: boolean }) {
  const g = useRef<THREE.Group>(null);
  const grad = useGrad();
  useFrame((s) => { if (!g.current || still) return; g.current.rotation.y = -0.5 + Math.sin(s.clock.elapsedTime * 0.6) * 0.7 + s.pointer.x * 0.5; g.current.rotation.x = 0.15 + s.pointer.y * 0.2; g.current.position.y = Math.sin(s.clock.elapsedTime) * 0.1; });
  const c = color === "violet" ? VIOLET : color === "ink" ? INK : BONE;
  return (
    <>
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 5, 6]} intensity={2.2} />
      <group ref={g} rotation={[0.15, -0.6, 0.1]}><Figure kind={kind} color={c} edge={color === "ink" ? BONE : INK} grad={grad} /></group>
    </>
  );
}

export default function FigureInner({ kind, color, still }: { kind: Kind; color: string; still: boolean }) {
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 7.5], fov: 32 }} frameloop={still ? "demand" : "always"} gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}>
      <Spin kind={kind} color={color} still={still} />
    </Canvas>
  );
}
