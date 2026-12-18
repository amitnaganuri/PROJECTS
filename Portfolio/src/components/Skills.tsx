"use client";

import { useState } from "react";
import type { SkillCategory } from "@/lib/types";
import FormModal, { type Field, type Values } from "./owner/FormModal";
import { useOwner } from "./owner/OwnerContext";
import { CreateButton, OwnerToolbar, PencilButton } from "./owner/OwnerControls";
import Section from "./ui/Section";
import { Icon } from "./ui/icons";
import TiltCard from "./ui/TiltCard";

const iconOptions = [
  { value: "code", label: "Code" },
  { value: "globe", label: "Globe" },
  { value: "server", label: "Server" },
  { value: "wrench", label: "Wrench" },
  { value: "braces", label: "Braces" },
  { value: "layers", label: "Layers" },
  { value: "brain", label: "Brain" },
  { value: "boxes", label: "Boxes" },
];

type Editing =
  | { type: "skill"; cat: number; item: number | "new" }
  | { type: "category"; cat: number | "new" }
  | null;

export default function Skills({ skills }: { skills: SkillCategory[] }) {
  const { save } = useOwner();
  const [editing, setEditing] = useState<Editing>(null);

  const skillFields: Field[] = [
    {
      name: "category",
      label: "Category",
      type: "select",
      required: true,
      options: skills.map((c, i) => ({ value: String(i), label: c.title })),
    },
    { name: "name", label: "Skill name", type: "text", required: true, placeholder: "e.g. TypeScript" },
    { name: "description", label: "Short description (shown on hover)", type: "textarea", rows: 2 },
  ];
  const catFields: Field[] = [
    { name: "title", label: "Category name", type: "text", required: true },
    { name: "icon", label: "Icon", type: "select", options: iconOptions },
  ];

  async function submitSkill(v: Values) {
    if (editing?.type !== "skill") return;
    const target = Number(v.category);
    const skill = { name: String(v.name), description: String(v.description ?? "") };
    const next = skills.map((c) => ({ ...c, items: [...c.items] }));
    if (editing.item !== "new") next[editing.cat].items.splice(editing.item, 1); // remove old (supports moving category)
    if (editing.item !== "new" && target === editing.cat) next[target].items.splice(editing.item, 0, skill);
    else next[target].items.push(skill);
    await save("skills", next);
  }

  async function submitCategory(v: Values) {
    if (editing?.type !== "category") return;
    const next = skills.map((c) => ({ ...c, items: [...c.items] }));
    if (editing.cat === "new") next.push({ title: String(v.title), icon: v.icon as SkillCategory["icon"], items: [] });
    else next[editing.cat] = { ...next[editing.cat], title: String(v.title), icon: v.icon as SkillCategory["icon"] };
    await save("skills", next);
  }

  const editSkill = editing?.type === "skill" && editing.item !== "new" ? skills[editing.cat]?.items[editing.item] : null;
  const editCat = editing?.type === "category" && editing.cat !== "new" ? skills[editing.cat] : null;

  return (
    <Section
      id="skills"
      eyebrow="Skills"
      title="Technologies I Work With"
      description="Hover or tap a technology to see what it is. No fake percentages — just the tools I actually use and learn."
    >
      <OwnerToolbar>
        <CreateButton label="Create skill" onClick={() => skills.length && setEditing({ type: "skill", cat: 0, item: "new" })} />
        <CreateButton label="Create category" onClick={() => setEditing({ type: "category", cat: "new" })} />
      </OwnerToolbar>

      <div className="grid gap-6 lg:grid-cols-2">
        {skills.map((cat, ci) => (
          <div key={cat.title + ci} data-reveal data-delay={String((ci % 2) * 0.08)} className="glass rounded-3xl p-6 sm:p-7">
            <div className="mb-5 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent/15 text-accent ring-1 ring-accent/30">
                <Icon name={cat.icon} size={20} />
              </span>
              <h3 className="text-lg font-semibold">{cat.title}</h3>
              <PencilButton label={`Edit category ${cat.title}`} onClick={() => setEditing({ type: "category", cat: ci })} className="ml-auto" />
            </div>

            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {cat.items.map((s, ii) => (
                <li key={s.name + ii} className="relative">
                  <TiltCard max={12} className="group rounded-xl border border-white/10 bg-white/[0.03]">
                    <button
                      type="button"
                      aria-label={`${s.name}: ${s.description}`}
                      className="flex h-full min-h-20 w-full flex-col items-center justify-center gap-1 rounded-xl px-2 py-3 text-center"
                    >
                      <span className="font-mono text-sm font-semibold text-white">{s.name}</span>
                      {s.description && (
                        <>
                          <span className="hidden text-[11px] leading-snug text-muted group-hover:block group-focus-within:block">{s.description}</span>
                          <span className="text-[10px] uppercase tracking-widest text-accent group-hover:hidden group-focus-within:hidden">details</span>
                        </>
                      )}
                    </button>
                    <PencilButton label={`Edit ${s.name}`} onClick={() => setEditing({ type: "skill", cat: ci, item: ii })} className="absolute -right-2 -top-2 z-10 h-8 w-8" />
                  </TiltCard>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <FormModal
        open={editing?.type === "skill"}
        title={editSkill ? "Edit skill" : "Create skill"}
        fields={skillFields}
        initial={
          editing?.type === "skill"
            ? { category: String(editing.cat), name: editSkill?.name ?? "", description: editSkill?.description ?? "" }
            : undefined
        }
        submitLabel={editSkill ? "Save changes" : "Submit"}
        onClose={() => setEditing(null)}
        onSubmit={submitSkill}
        onDelete={
          editing?.type === "skill" && editSkill
            ? () => {
                const next = skills.map((c) => ({ ...c, items: [...c.items] }));
                next[editing.cat].items.splice(editing.item as number, 1);
                return save("skills", next);
              }
            : undefined
        }
      />
      <FormModal
        open={editing?.type === "category"}
        title={editCat ? "Edit category" : "Create category"}
        fields={catFields}
        initial={editCat ? { title: editCat.title, icon: editCat.icon } : undefined}
        submitLabel={editCat ? "Save changes" : "Submit"}
        onClose={() => setEditing(null)}
        onSubmit={submitCategory}
        onDelete={
          editing?.type === "category" && editCat
            ? () => save("skills", skills.filter((_, i) => i !== editing.cat))
            : undefined
        }
      />
    </Section>
  );
}
