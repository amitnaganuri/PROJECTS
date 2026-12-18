import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { isOwner } from "@/lib/server/auth";
import { formatZodError, getContent, saveKey } from "@/lib/server/content";
import { CONTENT_KEYS, type ContentKey } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await getContent());
}

/** Body: { key: "projects" | "certificates" | ..., value: <the full updated collection> } */
export async function PUT(req: Request) {
  if (!(await isOwner())) return NextResponse.json({ error: "Owner login required" }, { status: 401 });
  let body: { key?: string; value?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (!body.key || !CONTENT_KEYS.includes(body.key as ContentKey)) {
    return NextResponse.json({ error: "Unknown section" }, { status: 400 });
  }
  try {
    const value = await saveKey(body.key as ContentKey, body.value);
    return NextResponse.json({ ok: true, value });
  } catch (e) {
    if (e instanceof ZodError) return NextResponse.json({ error: formatZodError(e) }, { status: 400 });
    console.error("content save failed", e);
    return NextResponse.json({ error: "Could not save. Is the folder writable?" }, { status: 500 });
  }
}
