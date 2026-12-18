"use client";

import { useEffect, useRef } from "react";
import { useFinePointer, useReducedMotion } from "@/lib/hooks";

/** Subtle follower ring on desktop only. The native cursor stays visible for accessibility. */
export default function CursorGlow() {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!fine || reduced) return;
    let x = 0, y = 0, cx = 0, cy = 0, raf = 0, running = false;
    const loop = () => {
      cx += (x - cx) * 0.18;
      cy += (y - cy) * 0.18;
      if (ring.current) ring.current.style.transform = `translate3d(${cx - 16}px, ${cy - 16}px, 0)`;
      if (Math.abs(x - cx) + Math.abs(y - cy) > 0.3) raf = requestAnimationFrame(loop);
      else running = false;
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (ring.current) ring.current.style.opacity = "1";
      if (!running) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    };
    const hide = () => ring.current && (ring.current.style.opacity = "0");
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", hide);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", hide);
    };
  }, [fine, reduced]);

  if (!fine || reduced) return null;
  return (
    <div
      ref={ring}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[90] h-8 w-8 rounded-full border border-accent/60 opacity-0 mix-blend-screen transition-opacity duration-300"
      style={{ boxShadow: "0 0 24px rgba(77,141,255,.35)" }}
    />
  );
}
