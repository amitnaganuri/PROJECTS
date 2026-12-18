"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/hooks";

/**
 * Any descendant with `data-reveal` fades/slides in on scroll (GSAP ScrollTrigger).
 * Optional `data-delay="0.1"` staggers elements.
 */
export function useReveal(ref: React.RefObject<HTMLElement | null>) {
  const reduced = useReducedMotion();
  useEffect(() => {
    const root = ref.current;
    if (!root || reduced) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 36,
          opacity: 0,
          duration: 0.85,
          ease: "power3.out",
          delay: Number(el.dataset.delay ?? 0),
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });
    }, root);
    return () => ctx.revert();
  }, [ref, reduced]);
}

interface SectionProps {
  id: string;
  eyebrow?: string;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  center?: boolean;
}

export default function Section({ id, eyebrow, title, description, children, className = "", center }: SectionProps) {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  return (
    <section id={id} ref={ref} aria-labelledby={`${id}-title`} className={`relative py-24 sm:py-32 ${className}`}>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <header data-reveal className={`mb-12 max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
          {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
          <h2 id={`${id}-title`} className="text-3xl font-bold tracking-tight sm:text-5xl">
            {title}
          </h2>
          {description && <p className="mt-4 text-base text-muted sm:text-lg">{description}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}
