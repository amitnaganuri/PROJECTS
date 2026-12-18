"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { Points } from "three";

// Deterministic PRNG so the field is stable between renders.
function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default function ParticleBackground({ count, reduced }: { count: number; reduced: boolean }) {
  const ref = useRef<Points>(null);
  const positions = useMemo(() => {
    const rnd = mulberry32(42);
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      a[i * 3] = (rnd() - 0.5) * 20;
      a[i * 3 + 1] = (rnd() - 0.5) * 12;
      a[i * 3 + 2] = (rnd() - 0.5) * 10 - 1;
    }
    return a;
  }, [count]);

  useFrame((_, dt) => {
    if (reduced || !ref.current) return;
    ref.current.rotation.y += dt * 0.012;
    ref.current.rotation.x += dt * 0.004;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.035} sizeAttenuation color="#8fb5ff" transparent opacity={0.7} depthWrite={false} />
    </points>
  );
}
