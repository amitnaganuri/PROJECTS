"use client";

import { Download, Eye, FileText, Sparkles } from "lucide-react";
import { useCallback, useState } from "react";
import { newId } from "@/lib/profile";
import type { Certificate } from "@/lib/types";
import FormModal, { type Field, type Values } from "./owner/FormModal";
import { useOwner } from "./owner/OwnerContext";
import { CreateButton, OwnerToolbar, PencilButton } from "./owner/OwnerControls";
import Modal from "./ui/Modal";
import Section from "./ui/Section";
import TiltCard from "./ui/TiltCard";

const isPdf = (f: string) => f.toLowerCase().split("?")[0].endsWith(".pdf");

const fields: Field[] = [
  { name: "title", label: "Certificate title", type: "text", required: true, placeholder: "e.g. Python for Everybody" },
  { name: "issuer", label: "Issuing organization", type: "text", required: true, placeholder: "e.g. Coursera" },
  { name: "date", label: "Date of completion", type: "text", required: true, placeholder: "e.g. March 2026" },
  { name: "file", label: "Certificate file (PDF or image)", type: "file", kind: "certificate", accept: ".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/*", required: true },
  { name: "thumbnail", label: "Preview image (optional)", type: "file", kind: "thumbnail", accept: ".png,.jpg,.jpeg,.webp,image/*", help: "For PDFs, add an image to show as the thumbnail." },
];

export default function Certificates({ certificates }: { certificates: Certificate[] }) {
  const { save } = useOwner();
  const [selected, setSelected] = useState<Certificate | null>(null);
  const [editing, setEditing] = useState<Certificate | "new" | null>(null);
  const close = useCallback(() => setSelected(null), []);
  const current = editing && editing !== "new" ? editing : null;

  async function submit(v: Values) {
    const item = { ...v, id: current?.id ?? newId(String(v.title)) } as unknown as Certificate;
    await save("certificates", current ? certificates.map((c) => (c.id === item.id ? item : c)) : [item, ...certificates]);
  }

  return (
    <Section id="certificates" eyebrow="Certificates" title="Certificates & Learning">
      <OwnerToolbar>
        <CreateButton label="Create certificate" onClick={() => setEditing("new")} />
        <span className="text-xs text-muted">Upload a certificate (PDF / image) — it appears in the gallery right away.</span>
      </OwnerToolbar>

      {certificates.length === 0 ? (
        <div data-reveal className="glass mx-auto max-w-2xl rounded-3xl p-10 text-center">
          <span className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-accent/25 to-accent2/25 text-accent ring-1 ring-white/10">
            <Sparkles size={28} aria-hidden="true" />
          </span>
          <p className="text-lg text-white/90">Certificates are coming soon. I&apos;m continuously learning and adding new achievements.</p>
        </div>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {certificates.map((c) => (
            <li key={c.id} data-reveal>
              <TiltCard className="glass flex h-full flex-col overflow-hidden rounded-3xl">
                <PencilButton label={`Edit ${c.title}`} onClick={() => setEditing(c)} className="absolute right-3 top-3 z-10" />
                <div className="grid aspect-[4/3] place-items-center bg-white/[0.03]">
                  {c.thumbnail || !isPdf(c.file) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.thumbnail ?? c.file} alt={`Certificate: ${c.title}`} loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <FileText size={48} className="text-accent" aria-label={`PDF certificate: ${c.title}`} />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-semibold">{c.title}</h3>
                  <p className="mt-1 text-sm text-muted">{c.issuer}</p>
                  <p className="font-mono text-xs text-muted">{c.date}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <button className="btn btn-primary btn-sm" onClick={() => setSelected(c)}>
                      <Eye size={16} aria-hidden="true" /> View Certificate
                    </button>
                    <a className="btn btn-ghost btn-sm" href={c.file} download>
                      <Download size={16} aria-hidden="true" /> Download
                    </a>
                  </div>
                </div>
              </TiltCard>
            </li>
          ))}
        </ul>
      )}

      <Modal open={!!selected} onClose={close} title={selected ? `Certificate: ${selected.title}` : "Certificate"} wide>
        {selected && (
          <div>
            <h3 className="pr-10 text-xl font-semibold">{selected.title}</h3>
            <p className="mb-4 text-sm text-muted">
              {selected.issuer} · {selected.date}
            </p>
            {isPdf(selected.file) ? (
              <iframe src={selected.file} title={selected.title} className="h-[65vh] w-full rounded-xl border border-white/10 bg-white" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={selected.file} alt={`Certificate: ${selected.title}`} className="mx-auto max-h-[65vh] rounded-xl" />
            )}
            <a className="btn btn-ghost mt-5" href={selected.file} download>
              <Download size={16} aria-hidden="true" /> Download Certificate
            </a>
          </div>
        )}
      </Modal>

      <FormModal
        open={!!editing}
        title={current ? "Edit certificate" : "Create certificate"}
        description="Enter the details, upload the file and press Submit."
        fields={fields}
        initial={current ? ({ ...current } as unknown as Values) : undefined}
        submitLabel={current ? "Save changes" : "Submit"}
        onClose={() => setEditing(null)}
        onSubmit={submit}
        onDelete={current ? () => save("certificates", certificates.filter((c) => c.id !== current.id)) : undefined}
      />
    </Section>
  );
}
