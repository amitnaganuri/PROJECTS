"use client";

import { Loader2, Trash2, Upload } from "lucide-react";
import { useState } from "react";
import Modal from "../ui/Modal";
import { useOwner } from "./OwnerContext";

export type Field =
  | { name: string; label: string; type: "text" | "url" | "email" | "tel"; required?: boolean; placeholder?: string; help?: string }
  | { name: string; label: string; type: "textarea"; rows?: number; required?: boolean; placeholder?: string; help?: string }
  | { name: string; label: string; type: "select"; options: { value: string; label: string }[]; required?: boolean; help?: string }
  /** One item per line -> string[] */
  | { name: string; label: string; type: "lines"; rows?: number; required?: boolean; placeholder?: string; help?: string }
  /** Comma separated -> string[] */
  | { name: string; label: string; type: "tags"; required?: boolean; placeholder?: string; help?: string }
  | {
      name: string;
      label: string;
      type: "file";
      kind: "certificate" | "thumbnail" | "resume";
      accept: string;
      required?: boolean;
      help?: string;
    };

export type Values = Record<string, string | string[]>;

const input =
  "w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-base text-white placeholder:text-white/40 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40";

function toState(fields: Field[], initial?: Values): Record<string, string> {
  const s: Record<string, string> = {};
  for (const f of fields) {
    const v = initial?.[f.name];
    if (Array.isArray(v)) s[f.name] = f.type === "tags" ? v.join(", ") : v.join("\n");
    else s[f.name] = v ?? (f.type === "select" ? f.options[0]?.value ?? "" : "");
  }
  return s;
}

function fromState(fields: Field[], s: Record<string, string>): Values {
  const out: Values = {};
  for (const f of fields) {
    const raw = s[f.name] ?? "";
    if (f.type === "lines") out[f.name] = raw.split("\n").map((x) => x.trim()).filter(Boolean);
    else if (f.type === "tags") out[f.name] = raw.split(",").map((x) => x.trim()).filter(Boolean);
    else out[f.name] = raw.trim();
  }
  return out;
}

interface Props {
  open: boolean;
  title: string;
  description?: string;
  fields: Field[];
  initial?: Values;
  submitLabel?: string;
  onClose: () => void;
  onSubmit: (values: Values) => Promise<void>;
  onDelete?: () => Promise<void>;
}

export default function FormModal(props: Props) {
  // key resets the form each time it opens for a different item
  return (
    <Modal open={props.open} onClose={props.onClose} title={props.title} wide>
      {props.open && <FormBody {...props} />}
    </Modal>
  );
}

function FormBody({ title, description, fields, initial, submitLabel = "Submit", onClose, onSubmit, onDelete }: Props) {
  const { upload } = useOwner();
  const [s, setS] = useState(() => toState(fields, initial));
  const [names, setNames] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const [error, setError] = useState("");

  const set = (k: string, v: string) => setS((p) => ({ ...p, [k]: v }));

  async function pick(f: Extract<Field, { type: "file" }>, file: File | undefined) {
    if (!file) return;
    setError("");
    setUploading(f.name);
    try {
      const url = await upload(file, f.kind);
      set(f.name, url);
      setNames((n) => ({ ...n, [f.name]: file.name }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(null);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    for (const f of fields) {
      if (f.type === "file" && f.required && !s[f.name]) return setError(`Please upload: ${f.label}`);
    }
    setBusy(true);
    try {
      await onSubmit(fromState(fields, s));
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  async function del() {
    if (!onDelete) return;
    if (!confirmDel) return setConfirmDel(true);
    setBusy(true);
    try {
      await onDelete();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="pr-10">
        <h3 className="text-xl font-bold">{title}</h3>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>

      {fields.map((f) => {
        const id = `f-${f.name}`;
        return (
          <div key={f.name}>
            <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
              {f.label} {f.required && <span className="text-rose-300" aria-hidden="true">*</span>}
            </label>

            {(f.type === "text" || f.type === "url" || f.type === "email" || f.type === "tel" || f.type === "tags") && (
              <input
                id={id}
                type={f.type === "tags" ? "text" : f.type}
                value={s[f.name]}
                onChange={(e) => set(f.name, e.target.value)}
                required={f.required}
                placeholder={f.placeholder}
                className={input}
              />
            )}
            {(f.type === "textarea" || f.type === "lines") && (
              <textarea
                id={id}
                rows={f.rows ?? (f.type === "lines" ? 4 : 4)}
                value={s[f.name]}
                onChange={(e) => set(f.name, e.target.value)}
                required={f.required}
                placeholder={f.placeholder}
                className={input}
              />
            )}
            {f.type === "select" && (
              <select id={id} value={s[f.name]} onChange={(e) => set(f.name, e.target.value)} required={f.required} className={input}>
                {f.options.map((o) => (
                  <option key={o.value} value={o.value} className="bg-surface">
                    {o.label}
                  </option>
                ))}
              </select>
            )}
            {f.type === "file" && (
              <div className="rounded-xl border border-dashed border-white/20 bg-white/[0.03] p-4">
                <label htmlFor={id} className="btn btn-ghost btn-sm cursor-pointer">
                  {uploading === f.name ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Upload size={16} aria-hidden="true" />}
                  {s[f.name] ? "Replace file" : "Choose file"}
                </label>
                <input id={id} type="file" accept={f.accept} className="sr-only" onChange={(e) => pick(f, e.target.files?.[0])} />
                <p className="mt-2 text-sm text-muted" role="status">
                  {uploading === f.name
                    ? "Uploading…"
                    : s[f.name]
                      ? `✓ ${names[f.name] ?? "File attached"}`
                      : "No file chosen yet."}
                </p>
              </div>
            )}
            {f.help && <p className="mt-1 text-xs text-muted">{f.help}</p>}
          </div>
        );
      })}

      {error && (
        <p role="alert" className="rounded-xl border border-rose-400/40 bg-rose-400/10 p-3 text-sm text-rose-200">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button type="submit" className="btn btn-primary" disabled={busy || !!uploading}>
          {busy ? "Saving…" : submitLabel}
        </button>
        <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>
          Cancel
        </button>
        {onDelete && (
          <button type="button" onClick={del} disabled={busy} className="btn ml-auto border border-rose-400/40 text-rose-300 hover:bg-rose-400/10">
            <Trash2 size={16} aria-hidden="true" /> {confirmDel ? "Click again to confirm" : "Delete"}
          </button>
        )}
      </div>
    </form>
  );
}
