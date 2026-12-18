import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE = "owner_session";

export function authConfigured(): boolean {
  return (process.env.ADMIN_PASSCODE ?? "").length >= 4;
}

function token(): string {
  return createHmac("sha256", process.env.ADMIN_PASSCODE ?? "").update("portfolio-owner-v1").digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function checkPasscode(input: string): boolean {
  return authConfigured() && safeEqual(input, process.env.ADMIN_PASSCODE ?? "");
}

export async function isOwner(): Promise<boolean> {
  if (!authConfigured()) return false;
  const v = (await cookies()).get(COOKIE)?.value;
  return !!v && safeEqual(v, token());
}

export async function setOwnerCookie(secure: boolean) {
  (await cookies()).set(COOKIE, token(), {
    httpOnly: true,
    sameSite: "strict",
    secure,
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearOwnerCookie() {
  (await cookies()).delete(COOKIE);
}
