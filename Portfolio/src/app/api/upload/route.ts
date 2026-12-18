import { NextResponse } from "next/server";
import { isOwner } from "@/lib/server/auth";
import { saveUpload } from "@/lib/server/content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!(await isOwner())) return NextResponse.json({ error: "Owner login required" }, { status: 401 });
  try {
    const form = await req.formData();
    const file = form.get("file");
    const kind = String(form.get("kind") ?? "");
    if (!(file instanceof File)) return NextResponse.json({ error: "No file received" }, { status: 400 });
    if (!["certificate", "thumbnail", "resume"].includes(kind)) {
      return NextResponse.json({ error: "Unknown upload type" }, { status: 400 });
    }
    const url = await saveUpload(file, kind as "certificate" | "thumbnail" | "resume");
    return NextResponse.json({ url });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Upload failed" }, { status: 400 });
  }
}
