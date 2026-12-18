import { NextResponse } from "next/server";
import { getGithubUsername } from "@/lib/profile";
import { getContent } from "@/lib/server/content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

let cache: { user: string; at: number; body: unknown } | null = null;

/**
 * Real GitHub contribution calendar for the last year.
 * GitHub has no public REST endpoint for this, so we use the open-source
 * github-contributions-api (github-contributions-api.jogruber.de). If it is
 * unreachable the card simply hides the heatmap.
 */
export async function GET() {
  const { settings } = await getContent();
  const user = settings.github ? getGithubUsername(settings.github) : null;
  if (!user) return NextResponse.json({ error: "No GitHub URL configured" }, { status: 404 });
  if (cache && cache.user === user && Date.now() - cache.at < 60 * 60 * 1000) return NextResponse.json(cache.body);

  try {
    const res = await fetch(`${process.env.GH_CONTRIB_API_URL ?? "https://github-contributions-api.jogruber.de/v4"}/${encodeURIComponent(user)}?y=last`, {
      signal: AbortSignal.timeout(12000),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Upstream responded ${res.status}`);
    const json = await res.json();
    const days = (json.contributions as { date: string; count: number }[]).map((d) => ({ date: d.date, count: d.count }));
    const body = { username: user, total: json.total?.lastYear ?? days.reduce((a, d) => a + d.count, 0), calendar: days };
    cache = { user, at: Date.now(), body };
    return NextResponse.json(body);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Unavailable" }, { status: 502 });
  }
}
