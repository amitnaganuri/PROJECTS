"use client";

import { Edges, Float, RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { usePointer } from "@/lib/hooks";
import SceneShell, { type SceneEnv } from "./SceneShell";

function Chip({ env }: { env: SceneEnv }) {
  const group = useRef<THREE.Group>(null);
  const cube = useRef<THREE.Mesh>(null);
  const pointer = usePointer();

  const pins = useMemo(() => {
    const out: { p: [number, number, number]; r: number }[] = [];
    for (let i = 0; i < 7; i++) {
      const o = -0.9 + i * 0.3;
      out.push({ p: [o, 1.12, 0], r: 0 }, { p: [o, -1.12, 0], r: 0 });
      out.push({ p: [1.12, o, 0], r: 1 }, { p: [-1.12, o, 0], r: 1 });
    }
    return out;
  }, []);

  useFrame((_, dt) => {
    const k = 1 - Math.exp(-dt * 3);
    const px = env.reduced ? 0 : pointer.current.x;
    const py = env.reduced ? 0 : pointer.current.y;
    if (group.current) {
      group.current.rotation.y += (-0.55 + px * 0.5 - group.current.rotation.y) * k;
      group.current.rotation.x += (-0.7 - py * 0.35 - group.current.rotation.x) * k;
    }
    if (cube.current && !env.reduced) {
      cube.current.rotation.y += dt * 0.8;
      cube.current.rotation.x += dt * 0.5;
    }
  });

  return (
    <group ref={group}>
      <RoundedBox args={[2, 2, 0.28]} radius={0.08} smoothness={env.lite ? 2 : 4}>
        <meshStandardMaterial color="#232a42" metalness={0.45} roughness={0.45} />
        <Edges color="#4d8dff" />
      </RoundedBox>
      <mesh position={[0, 0, 0.16]}>
        <boxGeometry args={[1.25, 1.25, 0.04]} />
        <meshStandardMaterial color="#0d1633" emissive="#4d8dff" emissiveIntensity={0.25} metalness={0.7} roughness={0.3} />
      </mesh>
      {pins.map((pin, i) => (
        <mesh key={i} position={pin.p}>
          <boxGeometry args={pin.r ? [0.22, 0.1, 0.06] : [0.1, 0.22, 0.06]} />
          <meshStandardMaterial color="#9b70ff" emissive="#9b70ff" emissiveIntensity={0.5} />
        </mesh>
      ))}
      <Float speed={2} floatIntensity={0.4} rotationIntensity={0}>
        <mesh ref={cube} position={[0, 0, 0.75]}>
          <boxGeometry args={[0.6, 0.6, 0.6]} />
          <meshStandardMaterial color="#4d8dff" emissive="#4d8dff" emissiveIntensity={0.7} metalness={0.4} roughness={0.2} />
          <Edges color="#ffffff" />
        </mesh>
      </Float>
    </group>
  );
}

/** Floating computer chip with a glowing core cube (About section). */
export default function ChipScene({ className = "" }: { className?: string }) {
  return (
    <SceneShell className={className} camera={[0, 0, 5.2]}>
      {(env) => (
        <>
          <ambientLight intensity={0.6} />
          <pointLight position={[3, 3, 4]} intensity={60} color="#4d8dff" />
          <pointLight position={[-4, -2, 3]} intensity={50} color="#9b70ff" />
          <Chip env={env} />
        </>
      )}
    </SceneShell>
  );
}
