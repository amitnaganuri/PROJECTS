"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/hooks";
import { newId } from "@/lib/profile";
import type { EducationItem } from "@/lib/types";
import FormModal, { type Field, type Values } from "./owner/FormModal";
import { useOwner } from "./owner/OwnerContext";
import { CreateButton, OwnerToolbar, PencilButton } from "./owner/OwnerControls";
import Section from "./ui/Section";
import { Icon } from "./ui/icons";
import TiltCard from "./ui/TiltCard";

const fields: Field[] = [
  { name: "level", label: "Level", type: "text", required: true, placeholder: "Undergraduate / Pre-University / Course" },
  { name: "title", label: "Degree / course", type: "text", required: true, placeholder: "Bachelor of Engineering" },
  { name: "field", label: "Field of study", type: "text", placeholder: "Computer Science and Engineering" },
  { name: "institution", label: "Institution", type: "text", required: true },
  { name: "period", label: "Period (optional)", type: "text", placeholder: "2024 – Present" },
  { name: "details", label: "Details (optional)", type: "textarea", rows: 3, help: "Only add grades or marks you want to show publicly." },
  {
    name: "icon",
    label: "Icon",
    type: "select",
    options: [
      { value: "graduation", label: "Graduation cap" },
      { value: "school", label: "School" },
      { value: "book", label: "Book" },
      { value: "award", label: "Award" },
    ],
  },
];

export default function Education({ education }: { education: EducationItem[] }) {
  const wrap = useRef<HTMLOListElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { save } = useOwner();
  const [editing, setEditing] = useState<EducationItem | "new" | null>(null);

  // Vertical connecting line "draws" itself as you scroll.
  useEffect(() => {
    if (reduced || !wrap.current || !fill.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        fill.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          transformOrigin: "top",
          scrollTrigger: { trigger: wrap.current, start: "top 70%", end: "bottom 60%", scrub: 0.6 },
        },
      );
    }, wrap);
    return () => ctx.revert();
  }, [reduced, education.length]);

  const current = editing && editing !== "new" ? editing : null;

  async function submit(v: Values) {
    const item = { ...v, id: current?.id ?? newId(String(v.title)) } as unknown as EducationItem;
    const next = current ? education.map((e) => (e.id === item.id ? item : e)) : [...education, item];
    await save("education", next);
  }

  return (
    <Section id="education" eyebrow="Education" title="My Education Journey">
      <OwnerToolbar>
        <CreateButton label="Create education" onClick={() => setEditing("new")} />
      </OwnerToolbar>

      <ol ref={wrap} className="relative mx-auto max-w-3xl space-y-10 pl-14 sm:pl-20">
        <div className="absolute bottom-0 left-[1.65rem] top-0 w-px bg-white/10 sm:left-[2.15rem]" aria-hidden="true">
          <div ref={fill} className="h-full w-full origin-top bg-gradient-to-b from-accent to-accent2" style={reduced ? undefined : { transform: "scaleY(0)" }} />
        </div>

        {education.map((e) => (
          <li key={e.id} data-reveal className="relative">
            <span className="absolute -left-14 top-3 grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-accent to-accent2 text-white shadow-[0_0_30px_-4px_rgba(77,141,255,0.7)] [transform:perspective(200px)_rotateX(12deg)_rotateY(-14deg)] sm:-left-20 sm:h-16 sm:w-16">
              <Icon name={e.icon} size={26} />
            </span>
            <TiltCard className="glass rounded-2xl p-6 sm:p-7">
              <PencilButton label={`Edit ${e.title}`} onClick={() => setEditing(e)} className="absolute right-3 top-3" />
              <p className="eyebrow mb-2">{e.level}</p>
              <h3 className="text-xl font-semibold sm:text-2xl">{e.title}</h3>
              {e.field && <p className="mt-1 text-accent">{e.field}</p>}
              <p className="mt-2 text-muted">{e.institution}</p>
              {e.period && <p className="mt-1 font-mono text-xs text-muted">{e.period}</p>}
              {e.details && <p className="mt-2 text-sm text-white/80">{e.details}</p>}
            </TiltCard>
          </li>
        ))}
      </ol>
      {education.length === 0 && <p className="text-center text-muted">No education entries yet.</p>}

      <FormModal
        open={!!editing}
        title={current ? "Edit education" : "Create education"}
        fields={fields}
        initial={current ? ({ ...current } as unknown as Values) : undefined}
        submitLabel={current ? "Save changes" : "Submit"}
        onClose={() => setEditing(null)}
        onSubmit={submit}
        onDelete={current ? () => save("education", education.filter((e) => e.id !== current.id)) : undefined}
      />
    </Section>
  );
}
