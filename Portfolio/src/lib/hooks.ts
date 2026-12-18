"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

function useMedia(query: string, server = false) {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => server,
  );
}

export const useReducedMotion = () => useMedia("(prefers-reduced-motion: reduce)");
/** Small screens or touch-first devices get the lightweight 3D scene. */
export const useIsMobile = () => useMedia("(max-width: 767px), (pointer: coarse)");
export const useFinePointer = () => useMedia("(pointer: fine)");

/** Normalised pointer position in [-1, 1], kept in a ref (no re-renders). */
export function usePointer() {
  const p = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const h = (e: PointerEvent) => {
      p.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      p.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", h, { passive: true });
    return () => window.removeEventListener("pointermove", h);
  }, []);
  return p;
}
