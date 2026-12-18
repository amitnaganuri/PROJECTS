import { promises as fs } from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { UPLOAD_ROOT } from "@/lib/server/content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TYPES: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
};

/** Serves files uploaded from the site (kept outside /public so they work without a rebuild). */
export async function GET(_req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const { path: parts } = await ctx.params;
  const target = path.resolve(UPLOAD_ROOT, ...parts);
  if (!target.startsWith(UPLOAD_ROOT + path.sep)) return new NextResponse("Not found", { status: 404 });
  const type = TYPES[path.extname(target).slice(1).toLowerCase()];
  if (!type) return new NextResponse("Not found", { status: 404 });
  try {
    const data = await fs.readFile(target);
    return new NextResponse(new Uint8Array(data), {
      headers: {
        "Content-Type": type,
        "Cache-Control": "public, max-age=3600",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "sandbox",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
