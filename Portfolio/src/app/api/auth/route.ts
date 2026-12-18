import { NextResponse } from "next/server";
import { authConfigured, checkPasscode, clearOwnerCookie, isOwner, setOwnerCookie } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ owner: await isOwner(), configured: authConfigured() });
}

export async function POST(req: Request) {
  if (!authConfigured()) {
    return NextResponse.json(
      { error: "Owner mode is not set up. Add ADMIN_PASSCODE to the .env.local file and restart the server." },
      { status: 503 },
    );
  }
  let passcode = "";
  try {
    passcode = String((await req.json()).passcode ?? "");
  } catch {
    /* ignore */
  }
  if (!checkPasscode(passcode)) {
    await new Promise((r) => setTimeout(r, 700)); // slow down guessing
    return NextResponse.json({ error: "Wrong passcode" }, { status: 401 });
  }
  const secure = req.headers.get("x-forwarded-proto") === "https" || new URL(req.url).protocol === "https:";
  await setOwnerCookie(secure);
  return NextResponse.json({ owner: true });
}

export async function DELETE() {
  await clearOwnerCookie();
  return NextResponse.json({ owner: false });
}
