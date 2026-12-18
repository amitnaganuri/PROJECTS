"use client";

import { Download, Eye } from "lucide-react";
import { useState } from "react";
import type { Settings } from "@/lib/types";
import FormModal, { type Field } from "./owner/FormModal";
import { useOwner } from "./owner/OwnerContext";
import { EditButton, OwnerToolbar } from "./owner/OwnerControls";
import Section from "./ui/Section";

const fields: Field[] = [
  { name: "resumePath", label: "New resume (PDF)", type: "file", kind: "resume", accept: ".pdf,application/pdf", required: true, help: "Replaces the resume used by every Download / View Resume button." },
];

export default function Resume({ settings }: { settings: Settings }) {
  const { save } = useOwner();
  const [editing, setEditing] = useState(false);

  return (
    <Section id="resume" eyebrow="Resume" title="Want to Know More About Me?" center>
      <OwnerToolbar>
        <EditButton label="Upload new resume" onClick={() => setEditing(true)} />
      </OwnerToolbar>
      <div data-reveal className="glass mx-auto flex max-w-2xl flex-col items-center gap-6 rounded-3xl p-10 text-center">
        <p className="text-muted">Grab my resume for a quick overview of my education, skills and projects.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <a href={settings.resumePath} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
            <Eye size={18} aria-hidden="true" /> View Resume
          </a>
          <a href={settings.resumePath} download="Amit_Naganuri_Resume.pdf" className="btn btn-ghost">
            <Download size={18} aria-hidden="true" /> Download Resume
          </a>
        </div>
      </div>

      <FormModal
        open={editing}
        title="Upload new resume"
        fields={fields}
        submitLabel="Submit"
        onClose={() => setEditing(false)}
        onSubmit={async (v) => save("settings", { ...settings, resumePath: v.resumePath })}
      />
    </Section>
  );
}
