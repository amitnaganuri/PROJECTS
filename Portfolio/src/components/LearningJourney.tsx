"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
import { newId } from "@/lib/profile";
import type { LearningItem } from "@/lib/types";
import FormModal, { type Field, type Values } from "./owner/FormModal";
import { useOwner } from "./owner/OwnerContext";
import { CreateButton, OwnerToolbar, PencilButton } from "./owner/OwnerControls";
import Section from "./ui/Section";
import { Icon } from "./ui/icons";

const fields: Field[] = [
  { name: "title", label: "Topic", type: "text", required: true },
  { name: "description", label: "Short description", type: "textarea", rows: 3, required: true },
  {
    name: "icon",
    label: "Icon",
    type: "select",
    options: [
      { value: "target", label: "Target" },
      { value: "code", label: "Code" },
      { value: "layers", label: "Layers" },
      { value: "braces", label: "Braces" },
      { value: "brain", label: "Brain" },
      { value: "workflow", label: "Workflow" },
      { value: "boxes", label: "Boxes" },
      { value: "book", label: "Book" },
      { value: "rocket", label: "Rocket" },
    ],
  },
];

export default function LearningJourney({ learning }: { learning: LearningItem[] }) {
  const track = useRef<HTMLUListElement>(null);
  const { save } = useOwner();
  const [editing, setEditing] = useState<LearningItem | "new" | null>(null);
  const current = editing && editing !== "new" ? editing : null;
  const scroll = (dir: 1 | -1) => track.current?.scrollBy({ left: dir * 340, behavior: "smooth" });

  async function submit(v: Values) {
    const item = { ...v, id: current?.id ?? newId(String(v.title)) } as unknown as LearningItem;
    await save("learning", current ? learning.map((l) => (l.id === item.id ? item : l)) : [...learning, item]);
  }

  return (
    <Section id="learning" eyebrow="Learning" title="Always Learning, Always Building">
      <OwnerToolbar>
        <CreateButton label="Create learning topic" onClick={() => setEditing("new")} />
      </OwnerToolbar>

      <div data-reveal className="relative">
        <div className="mb-5 flex justify-end gap-2">
          <button onClick={() => scroll(-1)} aria-label="Scroll learning timeline left" className="grid h-11 w-11 place-items-center rounded-full border border-white/10 transition hover:border-accent/60">
            <ChevronLeft size={20} />
          </button>
          <button onClick={() => scroll(1)} aria-label="Scroll learning timeline right" className="grid h-11 w-11 place-items-center rounded-full border border-white/10 transition hover:border-accent/60">
            <ChevronRight size={20} />
          </button>
        </div>

        <ul
          ref={track}
          tabIndex={0}
          aria-label="Learning interests timeline (scrollable)"
          className="no-scrollbar relative flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 pt-8"
        >
          <div className="pointer-events-none absolute left-0 right-0 top-[2.1rem] h-px bg-gradient-to-r from-accent via-accent2 to-accent/20" aria-hidden="true" />
          {learning.map((l, i) => (
            <li key={l.id} className="relative w-[280px] shrink-0 snap-start">
              <span className="relative z-10 mb-5 grid h-9 w-9 place-items-center rounded-full border border-accent bg-bg font-mono text-xs text-accent shadow-[0_0_20px_rgba(77,141,255,0.5)]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="glass relative h-[190px] rounded-2xl p-5 transition hover:-translate-y-1 hover:border-accent/50">
                <PencilButton label={`Edit ${l.title}`} onClick={() => setEditing(l)} className="absolute right-3 top-3" />
                <span className="mb-3 grid h-10 w-10 place-items-center rounded-lg bg-accent2/15 text-[#c4a8ff]">
                  <Icon name={l.icon} size={20} />
                </span>
                <h3 className="font-semibold">{l.title}</h3>
                <p className="mt-2 text-sm text-muted">{l.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <FormModal
        open={!!editing}
        title={current ? "Edit learning topic" : "Create learning topic"}
        fields={fields}
        initial={current ? ({ ...current } as unknown as Values) : undefined}
        submitLabel={current ? "Save changes" : "Submit"}
        onClose={() => setEditing(null)}
        onSubmit={submit}
        onDelete={current ? () => save("learning", learning.filter((l) => l.id !== current.id)) : undefined}
      />
    </Section>
  );
}
