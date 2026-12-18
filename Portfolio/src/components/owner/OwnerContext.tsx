"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { ContentKey } from "@/lib/types";
import AuthModal from "./AuthModal";

type UploadKind = "certificate" | "thumbnail" | "resume";

interface OwnerCtx {
  owner: boolean;
  configured: boolean;
  openLogin: () => void;
  logout: () => Promise<void>;
  /** Saves a whole collection (validated on the server) and refreshes the page data. */
  save: (key: ContentKey, value: unknown) => Promise<void>;
  upload: (file: File, kind: UploadKind) => Promise<string>;
}

const Ctx = createContext<OwnerCtx | null>(null);

export function useOwner(): OwnerCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useOwner must be used inside <OwnerProvider>");
  return c;
}

async function readError(r: Response, fallback: string) {
  try {
    return (await r.json()).error ?? fallback;
  } catch {
    return fallback;
  }
}

export function OwnerProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [owner, setOwner] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [loginOpen, setLoginOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setOwner(!!d.owner);
        setConfigured(!!d.configured);
      })
      .catch(() => {});
  }, []);

  const login = useCallback(async (passcode: string) => {
    const r = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode }),
    });
    if (!r.ok) throw new Error(await readError(r, "Login failed"));
    setOwner(true);
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth", { method: "DELETE" });
    setOwner(false);
  }, []);

  const save = useCallback(
    async (key: ContentKey, value: unknown) => {
      const r = await fetch("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value }),
      });
      if (r.status === 401) setOwner(false);
      if (!r.ok) throw new Error(await readError(r, "Could not save"));
      router.refresh();
    },
    [router],
  );

  const upload = useCallback(async (file: File, kind: UploadKind) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("kind", kind);
    const r = await fetch("/api/upload", { method: "POST", body: fd });
    if (!r.ok) throw new Error(await readError(r, "Upload failed"));
    return (await r.json()).url as string;
  }, []);

  const value = useMemo(
    () => ({ owner, configured, openLogin: () => setLoginOpen(true), logout, save, upload }),
    [owner, configured, logout, save, upload],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <AuthModal open={loginOpen} onClose={() => setLoginOpen(false)} configured={configured} onLogin={login} />
    </Ctx.Provider>
  );
}
