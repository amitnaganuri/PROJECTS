"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";

/** Rotating futuristic digital sphere: lit core, layered wireframes and glowing orbit rings. */
export default function TechSphere({ reduced, lite }: { reduced: boolean; lite: boolean }) {
  const core = useRef<Group>(null);
  const r1 = useRef<Group>(null);
  const r2 = useRef<Group>(null);
  const r3 = useRef<Group>(null);

  useFrame((_, dt) => {
    if (reduced) return;
    if (core.current) {
      core.current.rotation.y += dt * 0.22;
      core.current.rotation.x += dt * 0.07;
    }
    if (r1.current) r1.current.rotation.z += dt * 0.45;
    if (r2.current) r2.current.rotation.z -= dt * 0.32;
    if (r3.current) r3.current.rotation.z += dt * 0.2;
  });

  const seg = lite ? 64 : 160;

  return (
    <group>
      <group ref={core}>
        <mesh>
          <icosahedronGeometry args={[1.05, lite ? 2 : 4]} />
          <meshStandardMaterial color="#0d1633" emissive="#4d8dff" emissiveIntensity={0.4} metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[1.45, lite ? 1 : 2]} />
          <meshBasicMaterial color="#4d8dff" wireframe transparent opacity={0.45} />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[1.85, 1]} />
          <meshBasicMaterial color="#9b70ff" wireframe transparent opacity={0.22} />
        </mesh>
      </group>

      <group rotation={[Math.PI / 2.3, 0.3, 0]}>
        <group ref={r1}>
          <mesh>
            <torusGeometry args={[2.35, 0.012, 8, seg]} />
            <meshBasicMaterial color="#4d8dff" toneMapped={false} />
          </mesh>
          <mesh position={[2.35, 0, 0]}>
            <sphereGeometry args={[0.07, 16, 16]} />
            <meshBasicMaterial color="#8fb5ff" toneMapped={false} />
          </mesh>
        </group>
      </group>

      <group rotation={[0.5, Math.PI / 3, 0.2]}>
        <group ref={r2}>
          <mesh>
            <torusGeometry args={[2.75, 0.01, 8, seg]} />
            <meshBasicMaterial color="#9b70ff" toneMapped={false} />
          </mesh>
          <mesh position={[-2.75, 0, 0]}>
            <sphereGeometry args={[0.06, 16, 16]} />
            <meshBasicMaterial color="#c4a8ff" toneMapped={false} />
          </mesh>
        </group>
      </group>

      {!lite && (
        <group rotation={[1.2, -0.4, 0.8]}>
          <group ref={r3}>
            <mesh>
              <torusGeometry args={[3.15, 0.008, 8, seg]} />
              <meshBasicMaterial color="#4d8dff" transparent opacity={0.45} toneMapped={false} />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
}
