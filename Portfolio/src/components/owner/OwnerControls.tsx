"use client";

import { Pencil, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { useOwner } from "./OwnerContext";

/** Renders children only for the logged-in owner. */
export function OwnerOnly({ children }: { children: ReactNode }) {
  const { owner } = useOwner();
  return owner ? <>{children}</> : null;
}

/** "+ Create" style button (owner only). */
export function CreateButton({ label = "Create", onClick }: { label?: string; onClick: () => void }) {
  const { owner } = useOwner();
  if (!owner) return null;
  return (
    <button type="button" onClick={onClick} className="btn btn-primary btn-sm">
      <Plus size={16} aria-hidden="true" /> {label}
    </button>
  );
}

/** "Edit" outline button (owner only). */
export function EditButton({ label = "Edit", onClick, className = "" }: { label?: string; onClick: () => void; className?: string }) {
  const { owner } = useOwner();
  if (!owner) return null;
  return (
    <button type="button" onClick={onClick} className={`btn btn-ghost btn-sm ${className}`}>
      <Pencil size={14} aria-hidden="true" /> {label}
    </button>
  );
}

/** Small icon-only pencil used on cards/tiles (owner only). */
export function PencilButton({ label, onClick, className = "" }: { label: string; onClick: () => void; className?: string }) {
  const { owner } = useOwner();
  if (!owner) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`grid h-9 w-9 place-items-center rounded-lg border border-white/15 bg-bg/80 text-white/80 transition hover:border-accent hover:text-white ${className}`}
    >
      <Pencil size={14} aria-hidden="true" />
    </button>
  );
}

/** Row of owner actions shown at the top of a section. */
export function OwnerToolbar({ children }: { children: ReactNode }) {
  const { owner } = useOwner();
  if (!owner) return null;
  return (
    <div className="mb-6 flex flex-wrap items-center gap-2 rounded-2xl border border-accent/30 bg-accent/5 p-3" role="toolbar" aria-label="Owner tools for this section">
      <span className="mr-1 font-mono text-[11px] uppercase tracking-widest text-accent">Owner</span>
      {children}
    </div>
  );
}
