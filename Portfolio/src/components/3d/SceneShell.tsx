"use client";

import { Canvas } from "@react-three/fiber";
import { Component, type ReactNode, useEffect, useRef, useState } from "react";
import { useIsMobile, useReducedMotion } from "@/lib/hooks";

export type SceneEnv = { lite: boolean; reduced: boolean };

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(e: unknown) {
    console.warn("3D scene disabled, using fallback:", e);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/**
 * Wraps a R3F <Canvas> with: client-only mount, WebGL detection + fallback, error boundary,
 * lightweight mode on mobile, and render-loop pausing when off-screen or the tab is hidden.
 */
export default function SceneShell({
  children,
  className = "",
  fallback = <div className="orb-fallback" />,
  camera = [0, 0, 7],
  fov = 45,
}: {
  children: (env: SceneEnv) => ReactNode;
  className?: string;
  fallback?: ReactNode;
  camera?: [number, number, number];
  fov?: number;
}) {
  const lite = useIsMobile();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => setWebgl(hasWebGL()), []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const h = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", h);
    return () => document.removeEventListener("visibilitychange", h);
  }, []);

  return (
    <div ref={ref} className={className} aria-hidden="true">
      {webgl === true ? (
        <Boundary fallback={fallback}>
          <Canvas
            frameloop={inView && tabVisible ? "always" : "never"}
            dpr={lite ? [1, 1.25] : [1, 1.75]}
            gl={{ antialias: !lite, alpha: true, powerPreference: lite ? "low-power" : "high-performance" }}
            camera={{ position: camera, fov }}
          >
            {children({ lite, reduced })}
          </Canvas>
        </Boundary>
      ) : (
        fallback
      )}
    </div>
  );
}
