"use client";

import { Lock } from "lucide-react";
import { useState } from "react";
import Modal from "../ui/Modal";

export default function AuthModal({
  open,
  onClose,
  configured,
  onLogin,
}: {
  open: boolean;
  onClose: () => void;
  configured: boolean;
  onLogin: (passcode: string) => Promise<void>;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onLogin(code);
      setCode("");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Owner login">
      <form onSubmit={submit} className="space-y-4">
        <div className="flex items-center gap-3 pr-10">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent/15 text-accent">
            <Lock size={20} aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-xl font-semibold">Owner login</h3>
            <p className="text-sm text-muted">Unlock Create / Edit buttons on this site.</p>
          </div>
        </div>
        {!configured && (
          <p className="rounded-xl border border-amber-400/40 bg-amber-400/10 p-3 text-sm text-amber-200">
            Owner mode isn&apos;t set up yet. Add <code className="font-mono">ADMIN_PASSCODE=your-passcode</code> to the{" "}
            <code className="font-mono">.env.local</code> file and restart the server.
          </p>
        )}
        <div>
          <label htmlFor="owner-pass" className="mb-1.5 block text-sm">
            Passcode
          </label>
          <input
            id="owner-pass"
            type="password"
            autoComplete="current-password"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-base focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40"
          />
        </div>
        {error && (
          <p role="alert" className="text-sm text-rose-300">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy || !configured} className="btn btn-primary">
          {busy ? "Checking…" : "Unlock"}
        </button>
      </form>
    </Modal>
  );
}
