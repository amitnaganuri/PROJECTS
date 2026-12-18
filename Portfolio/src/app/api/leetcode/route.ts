import { NextResponse } from "next/server";
import { getLeetCodeUsername } from "@/lib/profile";
import { getContent } from "@/lib/server/content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const QUERY = `query userProfile($username: String!) {
  allQuestionsCount { difficulty count }
  matchedUser(username: $username) {
    username
    profile { ranking }
    submissionCalendar
    submitStats {
      acSubmissionNum { difficulty count submissions }
      totalSubmissionNum { difficulty count submissions }
    }
  }
  userContestRanking(username: $username) { attendedContestsCount rating globalRanking topPercentage }
}`;

type Diff = { difficulty: string; count: number; submissions?: number };
let cache: { user: string; at: number; body: unknown } | null = null;

/** Real LeetCode stats, fetched server-side from LeetCode's own public GraphQL endpoint (30 min cache). */
export async function GET() {
  const { settings } = await getContent();
  const user = settings.leetcode ? getLeetCodeUsername(settings.leetcode) : null;
  if (!user) return NextResponse.json({ error: "No LeetCode URL configured" }, { status: 404 });
  if (cache && cache.user === user && Date.now() - cache.at < 30 * 60 * 1000) return NextResponse.json(cache.body);

  try {
    const res = await fetch(process.env.LEETCODE_GRAPHQL_URL ?? "https://leetcode.com/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json", Referer: "https://leetcode.com", "User-Agent": "Mozilla/5.0 (portfolio-site)" },
      body: JSON.stringify({ query: QUERY, variables: { username: user } }),
      signal: AbortSignal.timeout(12000),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`LeetCode responded ${res.status}`);
    const json = await res.json();
    const mu = json?.data?.matchedUser;
    if (!mu) throw new Error("User not found");

    const ac: Diff[] = mu.submitStats?.acSubmissionNum ?? [];
    const total: Diff[] = mu.submitStats?.totalSubmissionNum ?? [];
    const pick = (arr: Diff[], d: string) => arr.find((x) => x.difficulty === d);
    const acAll = pick(ac, "All");
    const totAll = pick(total, "All");
    const acceptance =
      acAll?.submissions && totAll?.submissions ? Math.round((acAll.submissions / totAll.submissions) * 1000) / 10 : null;

    let calendar: { date: string; count: number }[] = [];
    try {
      const raw = JSON.parse(mu.submissionCalendar || "{}") as Record<string, number>;
      calendar = Object.entries(raw).map(([ts, count]) => ({
        date: new Date(Number(ts) * 1000).toISOString().slice(0, 10),
        count: Number(count),
      }));
    } catch {
      /* calendar is optional */
    }

    const cr = json?.data?.userContestRanking;
    const body = {
      username: mu.username as string,
      solved: {
        all: pick(ac, "All")?.count ?? 0,
        easy: pick(ac, "Easy")?.count ?? 0,
        medium: pick(ac, "Medium")?.count ?? 0,
        hard: pick(ac, "Hard")?.count ?? 0,
      },
      totals: {
        easy: pick(json.data.allQuestionsCount ?? [], "Easy")?.count ?? null,
        medium: pick(json.data.allQuestionsCount ?? [], "Medium")?.count ?? null,
        hard: pick(json.data.allQuestionsCount ?? [], "Hard")?.count ?? null,
      },
      acceptanceRate: acceptance,
      ranking: mu.profile?.ranking ?? null,
      contest: cr
        ? {
            rating: Math.round(cr.rating),
            attended: cr.attendedContestsCount,
            topPercentage: cr.topPercentage,
          }
        : null,
      calendar,
    };
    cache = { user, at: Date.now(), body };
    return NextResponse.json(body);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Unavailable" }, { status: 502 });
  }
}
