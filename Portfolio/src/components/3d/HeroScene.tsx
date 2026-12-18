"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { usePointer } from "@/lib/hooks";
import FloatingObjects from "./FloatingObjects";
import ParticleBackground from "./ParticleBackground";
import SceneShell, { type SceneEnv } from "./SceneShell";
import TechSphere from "./TechSphere";

/** Smooth mouse parallax: moves the camera slightly and tilts / offsets the sphere. */
function Rig({ env }: { env: SceneEnv }) {
  const group = useRef<THREE.Group>(null);
  const pointer = usePointer();
  const { viewport } = useThree();

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const k = 1 - Math.exp(-dt * 3);
    const px = env.reduced ? 0 : pointer.current.x;
    const py = env.reduced ? 0 : pointer.current.y;
    const wide = viewport.width > 8;

    // Desktop: sphere sits to the right of the headline. Mobile: sphere sits above the text.
    const tx = wide ? viewport.width * 0.2 : 0;
    const ty = wide ? 0 : viewport.height * 0.22;
    g.position.x += (tx + px * 0.35 - g.position.x) * k;
    g.position.y += (ty + py * 0.25 - g.position.y) * k;
    g.rotation.y += (px * 0.5 - g.rotation.y) * k;
    g.rotation.x += (-py * 0.35 - g.rotation.x) * k;
    g.scale.setScalar(THREE.MathUtils.clamp(viewport.width / 10, 0.55, 1.15));

    const cam = state.camera;
    cam.position.x += (px * 0.5 - cam.position.x) * k;
    cam.position.y += (py * 0.3 - cam.position.y) * k;
    cam.lookAt(0, 0, 0);
  });

  return (
    <group ref={group}>
      <TechSphere reduced={env.reduced} lite={env.lite} />
    </group>
  );
}

export default function HeroScene({ className = "" }: { className?: string }) {
  return (
    <SceneShell className={className}>
      {(env) => (
        <>
          <ambientLight intensity={0.5} />
          <pointLight position={[4, 3, 5]} intensity={90} color="#4d8dff" />
          <pointLight position={[-5, -2, 3]} intensity={70} color="#9b70ff" />
          <Rig env={env} />
          <FloatingObjects lite={env.lite} reduced={env.reduced} />
          <ParticleBackground count={env.lite ? 120 : 450} reduced={env.reduced} />
        </>
      )}
    </SceneShell>
  );
}
