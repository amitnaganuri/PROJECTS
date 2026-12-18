"use client";

import { Lock } from "lucide-react";
import { useOwner } from "./OwnerContext";

/** Discreet footer link for the site owner. */
export default function OwnerLink() {
  const { owner, openLogin, logout } = useOwner();
  return (
    <button
      type="button"
      onClick={owner ? logout : openLogin}
      className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-xs text-white/50 transition hover:text-white"
    >
      <Lock size={12} aria-hidden="true" /> {owner ? "Owner mode on – lock" : "Owner login"}
    </button>
  );
}
