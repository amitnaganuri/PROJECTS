"use client";

import { motion } from "framer-motion";
import { ArrowRight, Download, Mail } from "lucide-react";
import dynamic from "next/dynamic";
import { personal } from "@/data/personal";
import type { Settings } from "@/lib/types";
import SocialLinks from "./ui/SocialLinks";

// Lazy-loaded, client-only 3D scene (keeps the first paint fast).
const HeroScene = dynamic(() => import("./3d/HeroScene"), {
  ssr: false,
  loading: () => <div className="orb-fallback" />,
});

const fade = (i: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay: 0.15 + i * 0.12, ease: [0.22, 1, 0.36, 1] as const },
});

export default function Hero({ settings }: { settings: Settings }) {
  const { hero } = personal;
  return (
    <section id="home" aria-labelledby="home-title" className="relative isolate flex min-h-[100svh] items-center overflow-hidden">
      <div className="bg-grid absolute inset-0 -z-20" aria-hidden="true" />
      <HeroScene className="absolute inset-0 -z-10" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-bg to-transparent" aria-hidden="true" />

      <div className="mx-auto w-full max-w-6xl px-5 pb-16 pt-28 sm:px-8">
        <div className="max-w-2xl max-md:mt-[28svh]">
          <motion.p {...fade(0)} className="eyebrow mb-4">
            {personal.title}
          </motion.p>
          <motion.h1 {...fade(1)} id="home-title" className="text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
            {hero.heading} <span className="text-gradient">{hero.headingName}</span>
          </motion.h1>
          <motion.p {...fade(2)} className="mt-5 text-xl font-medium text-white/90 sm:text-2xl">
            {hero.subheading}
          </motion.p>
          <motion.p {...fade(3)} className="mt-4 max-w-xl text-base text-muted sm:text-lg">
            {hero.description}
          </motion.p>

          <motion.div {...fade(4)} className="mt-8 flex flex-wrap gap-3">
            <a href="#projects" className="btn btn-primary">
              Explore My Projects <ArrowRight size={18} aria-hidden="true" />
            </a>
            <a href={settings.resumePath} download="Amit_Naganuri_Resume.pdf" className="btn btn-ghost">
              <Download size={18} aria-hidden="true" /> Download Resume
            </a>
            <a href="#contact" className="btn btn-ghost">
              <Mail size={18} aria-hidden="true" /> Contact Me
            </a>
          </motion.div>

          <motion.div {...fade(5)} className="mt-8">
            <SocialLinks settings={settings} />
          </motion.div>
        </div>
      </div>

      {/* decorative code card (desktop) */}
      <div
        aria-hidden="true"
        className="glass absolute bottom-16 right-8 hidden rounded-xl px-5 py-4 font-mono text-xs leading-6 text-white/80 lg:block"
      >
        <p className="code-line text-muted" style={{ animationDelay: "1s" }}>{"// currently learning"}</p>
        <p className="code-line" style={{ animationDelay: "1.4s" }}>
          <span className="text-accent2">const</span> focus = [<span className="text-accent">&quot;DSA&quot;</span>,{" "}
          <span className="text-accent">&quot;Full-Stack&quot;</span>,
        </p>
        <p className="code-line pl-12" style={{ animationDelay: "1.8s" }}>
          <span className="text-accent">&quot;AI&quot;</span>];<span className="caret ml-1" />
        </p>
      </div>

      <a href="#about" aria-label="Scroll to About section" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 sm:block">
        <span className="flex h-9 w-6 justify-center rounded-full border border-white/25 pt-2">
          <span className="h-2 w-1 rounded-full bg-white/70" style={{ animation: "scrollHint 1.6s ease-in-out infinite" }} />
        </span>
      </a>
    </section>
  );
}
