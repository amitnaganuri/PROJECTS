"use client";

import { useState } from "react";
import { newId } from "@/lib/profile";
import type { Achievement } from "@/lib/types";
import FormModal, { type Field, type Values } from "./owner/FormModal";
import { useOwner } from "./owner/OwnerContext";
import { CreateButton, OwnerToolbar, PencilButton } from "./owner/OwnerControls";
import Section from "./ui/Section";
import { Icon } from "./ui/icons";
import TiltCard from "./ui/TiltCard";

const fields: Field[] = [
  { name: "title", label: "Title", type: "text", required: true, placeholder: "e.g. First Prize – Mini Hackathon" },
  { name: "description", label: "Description", type: "textarea", rows: 3, required: true },
  { name: "highlight", label: "Highlight (big text, optional)", type: "text", placeholder: "e.g. 1st Prize" },
  {
    name: "icon",
    label: "Icon",
    type: "select",
    options: [
      { value: "trophy", label: "Trophy" },
      { value: "medal", label: "Medal" },
      { value: "award", label: "Award" },
      { value: "rocket", label: "Rocket" },
      { value: "target", label: "Target" },
    ],
  },
];

export default function Achievements({ achievements }: { achievements: Achievement[] }) {
  const { save } = useOwner();
  const [editing, setEditing] = useState<Achievement | "new" | null>(null);
  const current = editing && editing !== "new" ? editing : null;

  async function submit(v: Values) {
    const item = { ...v, id: current?.id ?? newId(String(v.title)) } as unknown as Achievement;
    await save("achievements", current ? achievements.map((a) => (a.id === item.id ? item : a)) : [...achievements, item]);
  }

  return (
    <Section id="achievements" eyebrow="Achievements" title="Achievements & Recognition">
      <OwnerToolbar>
        <CreateButton label="Create achievement" onClick={() => setEditing("new")} />
      </OwnerToolbar>

      <ul className="grid gap-6 md:grid-cols-3">
        {achievements.map((a, i) => (
          <li key={a.id} data-reveal data-delay={String((i % 3) * 0.1)}>
            <TiltCard max={9} className="glass h-full rounded-3xl p-7">
              <PencilButton label={`Edit ${a.title}`} onClick={() => setEditing(a)} className="absolute right-4 top-4" />
              <div
                className="mb-6 grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br from-accent to-accent2 text-white shadow-[0_18px_40px_-12px_rgba(155,112,255,0.7)] [transform:perspective(300px)_rotateX(14deg)_rotateY(-16deg)]"
                aria-hidden="true"
              >
                <Icon name={a.icon} size={38} />
              </div>
              {a.highlight && <p className="text-gradient text-3xl font-bold">{a.highlight}</p>}
              <h3 className="mt-2 text-lg font-semibold">{a.title}</h3>
              <p className="mt-2 text-sm text-muted">{a.description}</p>
            </TiltCard>
          </li>
        ))}
      </ul>

      <FormModal
        open={!!editing}
        title={current ? "Edit achievement" : "Create achievement"}
        fields={fields}
        initial={current ? ({ ...current } as unknown as Values) : undefined}
        submitLabel={current ? "Save changes" : "Submit"}
        onClose={() => setEditing(null)}
        onSubmit={submit}
        onDelete={current ? () => save("achievements", achievements.filter((a) => a.id !== current.id)) : undefined}
      />
    </Section>
  );
}
