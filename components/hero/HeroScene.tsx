"use client";

import { useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { Kind } from "@/lib/three/shapes";
import { BONE, Figure, INK, VIOLET, useGrad, type Photo } from "./Figure";

type Spec = { kind: Kind; color: string; edge: string; pos: [number, number, number]; rot: [number, number, number]; scale: number; photo?: boolean; phase: number };

const SPECS: Spec[] = [
  { kind: "pouch", color: VIOLET, edge: INK, pos: [1.0, 0.3, 0], rot: [0.1, -0.5, 0.35], scale: 1.55, phase: 0 },
  { kind: "bottle", color: BONE, edge: INK, pos: [3.4, -0.6, -2.2], rot: [0, 0.4, -0.12], scale: 1.45, phase: 1.7 },
  { kind: "bar", color: INK, edge: BONE, pos: [-0.6, -1.3, 1.6], rot: [0.1, 0.5, -0.2], scale: 1.0, photo: true, phase: 3.1 },
  { kind: "jar", color: INK, edge: BONE, pos: [4.2, -2.1, 0.8], rot: [0.2, 0.2, 0.1], scale: 0.9, phase: 4.4 },
  { kind: "pouch", color: BONE, edge: INK, pos: [-2.4, 1.7, -1.6], rot: [0.2, 0.6, -0.5], scale: 0.9, phase: 5.2 },
];

function Scene({ still, progress, photos }: { still: boolean; progress: React.RefObject<{ v: number }>; photos: Photo[] }) {
  const grad = useGrad();
  const { viewport } = useThree();
  const refs = useRef<(THREE.Group | null)[]>([]);
  const aspect = viewport.width / viewport.height;
  const narrow = aspect < 1;
  const offX = narrow ? -0.4 : 1.6, offY = narrow ? -2.2 : 0, k = narrow ? 0.58 : 1;
  let photoIdx = 0;
  useFrame((state, dt) => {
    if (still) return;
    const t = state.clock.elapsedTime, pr = progress.current.v;
    SPECS.forEach((s, i) => {
      const g = refs.current[i]; if (!g) return;
      const depth = 0.6 + (i % 3) * 0.4; // unterschiedliche Parallaxe je Figur
      g.position.y += ((s.pos[1] * k + offY + Math.sin(t * 0.7 + s.phase) * 0.12 + pr * 2.2 * depth) - g.position.y) * Math.min(1, dt * 4);
      g.rotation.y += ((s.rot[1] + t * 0.22 * (i % 2 ? -1 : 1) + pr * 3 * depth + state.pointer.x * 0.5) - g.rotation.y) * Math.min(1, dt * 3);
      g.rotation.x += ((s.rot[0] + state.pointer.y * 0.25 + pr * 0.8) - g.rotation.x) * Math.min(1, dt * 3);
    });
  });
  return (
    <>
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 5, 6]} intensity={2.2} />
      {SPECS.map((s, i) => {
        const photo = s.photo ? photos[photoIdx++] ?? null : null;
        return (
          <group key={i} ref={(el) => { refs.current[i] = el; }} position={[s.pos[0] * k + offX, s.pos[1] * k + offY, s.pos[2]]} rotation={s.rot} scale={s.scale * k}>
            <Figure kind={s.kind} color={s.color} edge={s.edge} photo={photo} grad={grad} />
          </group>
        );
      })}
    </>
  );
}

export default function HeroScene({ still, progress, photos }: { still: boolean; progress: React.RefObject<{ v: number }>; photos: Photo[] }) {
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 11], fov: 32 }} frameloop={still ? "demand" : "always"} gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}>
      <Scene still={still} progress={progress} photos={photos} />
    </Canvas>
  );
}
