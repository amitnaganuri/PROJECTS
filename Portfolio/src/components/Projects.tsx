"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, Trophy, Users } from "lucide-react";
import { useCallback, useState } from "react";
import { statusLabels, type Project, type ProjectStatus } from "@/data/projects";
import { newId } from "@/lib/profile";
import FormModal, { type Field, type Values } from "./owner/FormModal";
import { useOwner } from "./owner/OwnerContext";
import { CreateButton, OwnerToolbar, PencilButton } from "./owner/OwnerControls";
import Modal from "./ui/Modal";
import Section from "./ui/Section";
import { GithubIcon } from "./ui/icons";
import TiltCard from "./ui/TiltCard";

const statusStyle: Record<ProjectStatus, string> = {
  completed: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  "in-progress": "border-amber-400/40 bg-amber-400/10 text-amber-300",
  concept: "border-accent2/50 bg-accent2/10 text-[#c4a8ff]",
};

function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusStyle[status]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {statusLabels[status]}
    </span>
  );
}

function ProjectCard({ p, onOpen, onEdit }: { p: Project; onOpen: () => void; onEdit: () => void }) {
  return (
    <TiltCard className="glass flex h-full flex-col rounded-3xl p-6">
      <div className="mb-4 flex items-start justify-between gap-3">
        <span className="font-mono text-xs uppercase tracking-widest text-accent">{p.category}</span>
        <span className="flex items-center gap-2">
          <StatusBadge status={p.status} />
          <PencilButton label={`Edit ${p.name}`} onClick={onEdit} />
        </span>
      </div>
      <h3 className="text-xl font-semibold leading-snug">{p.name}</h3>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{p.description}</p>

      {p.achievement && (
        <p className="mt-4 flex items-center gap-2 text-sm text-amber-300">
          <Trophy size={16} aria-hidden="true" /> {p.achievement}
        </p>
      )}

      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Technologies">
        {p.tech.map((t) => (
          <li key={t} className="chip">
            {t}
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-wrap gap-2">
        <button onClick={onOpen} className="btn btn-primary btn-sm">
          View Details
        </button>
        {p.github && (
          <a href={p.github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm" aria-label={`${p.name} on GitHub (opens in a new tab)`}>
            <GithubIcon className="h-4 w-4" /> GitHub
          </a>
        )}
        {p.live && (
          <a href={p.live} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm" aria-label={`${p.name} live demo (opens in a new tab)`}>
            <ExternalLink size={16} aria-hidden="true" /> Live Demo
          </a>
        )}
      </div>
    </TiltCard>
  );
}

const projectFields: Field[] = [
  { name: "name", label: "Project name", type: "text", required: true },
  { name: "category", label: "Category", type: "text", required: true, placeholder: "e.g. Full-Stack, AI / Automation, Web Development" },
  {
    name: "status",
    label: "Status",
    type: "select",
    required: true,
    options: [
      { value: "completed", label: "Completed" },
      { value: "in-progress", label: "In Progress" },
      { value: "concept", label: "Concept (idea only)" },
    ],
    help: "Be honest — this label is shown on the card.",
  },
  { name: "description", label: "Description", type: "textarea", rows: 4, required: true },
  { name: "tech", label: "Tech stack", type: "tags", placeholder: "Next.js, Python, PostgreSQL", help: "Separate with commas." },
  { name: "features", label: "Features (optional)", type: "lines", rows: 4, help: "One feature per line." },
  { name: "achievement", label: "Achievement (optional)", type: "text", placeholder: "e.g. First Prize – Mini Hackathon" },
  { name: "team", label: "Team members (optional)", type: "tags", help: "Separate with commas." },
  { name: "statusNote", label: "Status note (optional)", type: "textarea", rows: 2, help: "Shown in the details window, e.g. what is not finished yet." },
  { name: "github", label: "GitHub repository URL (optional)", type: "url", placeholder: "https://github.com/..." },
  { name: "live", label: "Live demo URL (optional)", type: "url", placeholder: "https://..." },
];

const filters: { key: "all" | ProjectStatus; label: string }[] = [
  { key: "all", label: "All" },
  { key: "completed", label: "Completed" },
  { key: "in-progress", label: "In Progress" },
  { key: "concept", label: "Concept" },
];

export default function Projects({ projects }: { projects: Project[] }) {
  const { save } = useOwner();
  const [editing, setEditing] = useState<Project | "new" | null>(null);
  const [filter, setFilter] = useState<"all" | ProjectStatus>("all");
  const [selected, setSelected] = useState<Project | null>(null);
  const close = useCallback(() => setSelected(null), []);
  const current = editing && editing !== "new" ? editing : null;

  async function submit(v: Values) {
    const item = { ...v, id: current?.id ?? newId(String(v.name)) } as unknown as Project;
    const next = current ? projects.map((p) => (p.id === item.id ? item : p)) : [item, ...projects];
    await save("projects", next);
    setFilter("all");
  }

  const visible = projects.filter((p) => filter === "all" || p.status === filter);

  return (
    <Section
      id="projects"
      eyebrow="Projects"
      title="Things I've Built"
      description="Every project is labelled honestly as completed, in progress or a concept."
    >
      <OwnerToolbar>
        <CreateButton label="Create project" onClick={() => setEditing("new")} />
        <span className="text-xs text-muted">Add a new project — it appears here as soon as you submit.</span>
      </OwnerToolbar>

      <div data-reveal role="group" aria-label="Filter projects by status" className="mb-8 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            aria-pressed={filter === f.key}
            className={`min-h-10 rounded-full border px-4 text-sm transition ${
              filter === f.key ? "border-accent bg-accent/15 text-white" : "border-white/10 text-muted hover:text-white"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <motion.ul layout className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {visible.map((p) => (
            <motion.li
              key={p.id}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.3 }}
            >
              <ProjectCard p={p} onOpen={() => setSelected(p)} onEdit={() => setEditing(p)} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      {visible.length === 0 && <p className="text-muted">No projects in this category yet.</p>}

      <FormModal
        open={!!editing}
        title={current ? "Edit project" : "Create project"}
        description="Fill in the details and press Submit — the project is added to your portfolio immediately."
        fields={projectFields}
        initial={current ? ({ ...current } as unknown as Values) : { status: "in-progress" }}
        submitLabel={current ? "Save changes" : "Submit"}
        onClose={() => setEditing(null)}
        onSubmit={submit}
        onDelete={current ? () => save("projects", projects.filter((p) => p.id !== current.id)) : undefined}
      />

      <Modal open={!!selected} onClose={close} title={selected?.name ?? "Project details"}>
        {selected && (
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-3 pr-10">
              <StatusBadge status={selected.status} />
              <span className="font-mono text-xs uppercase tracking-widest text-accent">{selected.category}</span>
            </div>
            <h3 className="text-2xl font-bold">{selected.name}</h3>
            <p className="mt-3 text-muted">{selected.description}</p>

            {selected.statusNote && (
              <p className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm text-white/80">{selected.statusNote}</p>
            )}
            {selected.achievement && (
              <p className="mt-4 flex items-center gap-2 font-medium text-amber-300">
                <Trophy size={18} aria-hidden="true" /> {selected.achievement}
              </p>
            )}

            <h4 className="mb-2 mt-6 font-mono text-sm uppercase tracking-widest text-accent">Tech stack</h4>
            <ul className="flex flex-wrap gap-2">
              {selected.tech.map((t) => (
                <li key={t} className="chip">
                  {t}
                </li>
              ))}
            </ul>

            {selected.features && (
              <>
                <h4 className="mb-2 mt-6 font-mono text-sm uppercase tracking-widest text-accent">
                  {selected.status === "concept" ? "Main concept" : "Features / scope"}
                </h4>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {selected.features.map((f) => (
                    <li key={f} className="flex gap-2 text-sm text-white/85">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent2" aria-hidden="true" />
                      {f}
                    </li>
                  ))}
                </ul>
              </>
            )}

            {selected.team && (
              <>
                <h4 className="mb-2 mt-6 flex items-center gap-2 font-mono text-sm uppercase tracking-widest text-accent">
                  <Users size={16} aria-hidden="true" /> Team
                </h4>
                <p className="text-sm text-white/85">{selected.team.join(", ")}</p>
              </>
            )}

            {(selected.github || selected.live) && (
              <div className="mt-8 flex flex-wrap gap-3">
                {selected.github && (
                  <a href={selected.github} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                    <GithubIcon className="h-4 w-4" /> View on GitHub
                  </a>
                )}
                {selected.live && (
                  <a href={selected.live} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                    <ExternalLink size={16} aria-hidden="true" /> Live Demo
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>
    </Section>
  );
}
