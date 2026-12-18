"use client";

import { Billboard, Float } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

function makeTexture(text: string, color: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.font = `600 ${text.length > 2 ? 92 : 128}px ui-monospace, Menlo, Consolas, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = color;
  ctx.shadowBlur = 26;
  ctx.fillStyle = color;
  ctx.fillText(text, 128, 132);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// nx / ny are in [-1, 1] and scaled to the visible viewport so the layout adapts to any screen.
const SYMBOLS = [
  { t: "{ }", nx: -0.82, ny: 0.55, z: -1, c: "#4d8dff" },
  { t: "</>", nx: 0.9, ny: 0.62, z: -2, c: "#9b70ff" },
  { t: "()", nx: -0.6, ny: -0.62, z: 0.5, c: "#9b70ff" },
  { t: "=>", nx: 0.75, ny: -0.55, z: -0.5, c: "#4d8dff" },
  { t: "[ ]", nx: -0.3, ny: 0.85, z: -2.5, c: "#4d8dff" },
  { t: "#", nx: 0.45, ny: -0.85, z: -1.5, c: "#9b70ff" },
  { t: "&&", nx: -0.95, ny: -0.1, z: -2, c: "#9b70ff" },
  { t: ";", nx: 0.3, ny: 0.78, z: 0.8, c: "#4d8dff" },
];

const SHAPES = [
  { k: "octa", nx: -0.45, ny: 0.35, z: 1.2, c: "#4d8dff", s: 0.28 },
  { k: "knot", nx: 0.62, ny: 0.1, z: 1, c: "#9b70ff", s: 0.22 },
  { k: "box", nx: -0.75, ny: -0.35, z: 0.2, c: "#4d8dff", s: 0.26 },
  { k: "tetra", nx: 0.2, ny: -0.5, z: 1.6, c: "#9b70ff", s: 0.28 },
  { k: "dodeca", nx: 0.95, ny: -0.2, z: -1, c: "#4d8dff", s: 0.24 },
];

function Shape({ k, color, s }: { k: string; color: string; s: number }) {
  return (
    <mesh scale={s}>
      {k === "octa" && <octahedronGeometry args={[1]} />}
      {k === "knot" && <torusKnotGeometry args={[0.7, 0.22, 64, 8]} />}
      {k === "box" && <boxGeometry args={[1.2, 1.2, 1.2]} />}
      {k === "tetra" && <tetrahedronGeometry args={[1.1]} />}
      {k === "dodeca" && <dodecahedronGeometry args={[1]} />}
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} metalness={0.6} roughness={0.3} wireframe />
    </mesh>
  );
}

export default function FloatingObjects({ lite, reduced }: { lite: boolean; reduced: boolean }) {
  const { viewport } = useThree();
  const sx = Math.min(viewport.width / 2 - 0.4, 6.2);
  const sy = Math.min(viewport.height / 2 - 0.3, 3.2);
  // Keep objects clear of the hero text: right-hand side on wide screens, top area on narrow ones.
  const wide = viewport.width > 8;
  const pos = (nx: number, ny: number, z: number): [number, number, number] =>
    wide
      ? [sx * (0.3 + 0.7 * (nx * 0.5 + 0.5)), ny * sy, z]
      : [nx * sx, sy * (0.3 + 0.7 * (ny * 0.5 + 0.5)), z];

  const symbols = useMemo(() => (lite ? SYMBOLS.slice(0, 4) : SYMBOLS), [lite]);
  const shapes = useMemo(() => (lite ? SHAPES.slice(0, 2) : SHAPES), [lite]);
  const textures = useMemo(() => symbols.map((s) => makeTexture(s.t, s.c)), [symbols]);

  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures]);

  const speed = reduced ? 0 : 1;

  return (
    <group>
      {symbols.map((s, i) => (
        <Float key={s.t} speed={1.2 * speed} floatIntensity={0.8} rotationIntensity={0} position={pos(s.nx, s.ny, s.z)}>
          <Billboard>
            <mesh scale={lite ? 0.85 : 1.1}>
              <planeGeometry args={[1, 1]} />
              <meshBasicMaterial map={textures[i]} transparent depthWrite={false} toneMapped={false} opacity={0.9} />
            </mesh>
          </Billboard>
        </Float>
      ))}
      {shapes.map((s) => (
        <Float key={s.k} speed={1.5 * speed} floatIntensity={1} rotationIntensity={1.2 * speed} position={pos(s.nx, s.ny, s.z)}>
          <Shape k={s.k} color={s.c} s={s.s} />
        </Float>
      ))}
    </group>
  );
}
