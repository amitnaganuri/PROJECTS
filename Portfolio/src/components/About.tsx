"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { About as AboutData, EducationItem } from "@/lib/types";
import FormModal, { type Field } from "./owner/FormModal";
import { useOwner } from "./owner/OwnerContext";
import { OwnerToolbar, EditButton } from "./owner/OwnerControls";
import LazyMount from "./ui/LazyMount";
import Section from "./ui/Section";
import { Icon, type IconName } from "./ui/icons";
import TiltCard from "./ui/TiltCard";

const ChipScene = dynamic(() => import("./3d/ChipScene"), { ssr: false, loading: () => <div className="orb-fallback" /> });

const FACT_ICONS: IconName[] = ["graduation", "code", "layers", "brain", "target", "rocket"];
const fields: Field[] = [
  { name: "intro", label: "Introduction", type: "textarea", rows: 6, required: true },
  { name: "goals", label: "Career goals", type: "lines", rows: 5, help: "One goal per line." },
  { name: "facts", label: "Quick facts (cards)", type: "lines", rows: 6, help: "One fact per line." },
];

export default function About({ about, education }: { about: AboutData; education: EducationItem[] }) {
  const { save } = useOwner();
  const [editing, setEditing] = useState(false);
  const first = education[0];
  const second = education[1];

  return (
    <Section id="about" eyebrow="About" title="A Little About Me">
      <OwnerToolbar>
        <EditButton label="Edit About" onClick={() => setEditing(true)} />
      </OwnerToolbar>

      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div>
          <p data-reveal className="text-lg leading-relaxed text-white/85">
            {about.intro}
          </p>

          <div data-reveal data-delay="0.1" className="mt-8">
            <h3 className="mb-3 font-mono text-sm uppercase tracking-widest text-accent">Career goals</h3>
            <ul className="space-y-2 text-muted">
              {about.goals.map((g) => (
                <li key={g} className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent2" aria-hidden="true" />
                  {g}
                </li>
              ))}
            </ul>
          </div>

          {first && (
            <p data-reveal data-delay="0.15" className="mt-8 text-sm text-muted">
              <span className="text-white">Education:</span> {first.title}
              {first.field ? ` – ${first.field}` : ""}, {first.institution}.
              {second ? ` Previously ${second.institution}.` : ""} Based in Karnataka, India.
            </p>
          )}
        </div>

        <div data-reveal className="relative">
          <LazyMount className="relative mx-auto h-[300px] w-full max-w-md sm:h-[380px]">
            <ChipScene className="absolute inset-0" />
          </LazyMount>
          <div className="absolute inset-0 -z-10 rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />
        </div>
      </div>

      <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {about.facts.map((f, i) => (
          <li key={`${f.text}-${i}`} data-reveal data-delay={String(i * 0.06)}>
            <TiltCard className="glass flex h-full items-center gap-4 rounded-2xl p-5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-accent/25 to-accent2/25 text-accent ring-1 ring-white/10">
                <Icon name={f.icon} size={22} />
              </span>
              <span className="font-medium">{f.text}</span>
            </TiltCard>
          </li>
        ))}
      </ul>

      <FormModal
        open={editing}
        title="Edit About"
        description="Changes appear on the website as soon as you submit."
        fields={fields}
        initial={{ intro: about.intro, goals: about.goals, facts: about.facts.map((f) => f.text) }}
        submitLabel="Save changes"
        onClose={() => setEditing(false)}
        onSubmit={async (v) => {
          const facts = (v.facts as string[]).map((text, i) => ({ text, icon: FACT_ICONS[i % FACT_ICONS.length] }));
          await save("about", { intro: v.intro, goals: v.goals, facts });
        }}
      />
    </Section>
  );
}
