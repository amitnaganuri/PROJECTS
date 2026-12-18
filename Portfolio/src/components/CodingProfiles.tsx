"use client";

import { ExternalLink, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { getGithubUsername, getLeetCodeUsername } from "@/lib/profile";
import type { Settings } from "@/lib/types";
import FormModal, { type Field } from "./owner/FormModal";
import { useOwner } from "./owner/OwnerContext";
import { EditButton, OwnerToolbar } from "./owner/OwnerControls";
import Heatmap from "./ui/Heatmap";
import Section from "./ui/Section";
import { GithubIcon, LeetCodeIcon, LinkedinIcon } from "./ui/icons";
import TiltCard from "./ui/TiltCard";

type Load<T> = { state: "loading" } | { state: "ok"; data: T } | { state: "failed" };

function useJson<T>(url: string | null): Load<T> {
  const [res, setRes] = useState<Load<T>>({ state: "loading" });
  useEffect(() => {
    if (!url) return;
    const ac = new AbortController();
    fetch(url, { signal: ac.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data: T) => setRes({ state: "ok", data }))
      .catch((e) => {
        if (e?.name !== "AbortError") setRes({ state: "failed" });
      });
    return () => ac.abort();
  }, [url]);
  return url ? res : { state: "failed" };
}

/* ------------------------------ GitHub ------------------------------ */
interface Repo {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  stargazers_count: number;
  language: string | null;
  fork: boolean;
}
interface GhContrib {
  total: number;
  calendar: { date: string; count: number }[];
}

function GithubCard({ settings }: { settings: Settings }) {
  const user = settings.github ? getGithubUsername(settings.github) : null;
  const repos = useJson<Repo[]>(user ? `https://api.github.com/users/${user}/repos?sort=updated&per_page=8` : null);
  const contrib = useJson<GhContrib>(user ? "/api/github-contributions" : null);

  const list =
    repos.state === "ok"
      ? repos.data.filter((r) => !r.fork && r.html_url.toLowerCase() !== settings.githubRepo.toLowerCase()).slice(0, 4)
      : [];

  return (
    <TiltCard className="glass flex h-full flex-col rounded-3xl p-6">
      <div className="mb-4 flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/10">
          <GithubIcon className="h-6 w-6" />
        </span>
        <div>
          <h3 className="text-lg font-semibold">GitHub</h3>
          {user && <p className="font-mono text-xs text-muted">@{user}</p>}
        </div>
      </div>
      <p className="text-sm text-muted">Source code, experiments and project repositories.</p>

      {contrib.state === "ok" && (
        <div className="mt-5">
          <h4 className="mb-2 font-mono text-xs uppercase tracking-widest text-accent">Contribution activity</h4>
          <Heatmap calendar={contrib.data.calendar} label={`GitHub contribution activity for ${user}`} />
          <p className="mt-2 text-xs text-muted">{contrib.data.total} contributions in the last year</p>
        </div>
      )}

      {settings.githubRepo && (
        <>
          <h4 className="mb-2 mt-5 font-mono text-xs uppercase tracking-widest text-accent">Featured repository</h4>
          <a href={settings.githubRepo} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm transition hover:border-accent/60">
            <span className="font-mono font-semibold">{settings.githubRepo.split("/").filter(Boolean).pop()}</span>
            <span className="block text-xs text-muted">Featured on GitHub</span>
          </a>
        </>
      )}

      {list.length > 0 && (
        <>
          <h4 className="mb-2 mt-5 font-mono text-xs uppercase tracking-widest text-accent">Latest public repositories</h4>
          <ul className="space-y-2">
            {list.map((r) => (
              <li key={r.id}>
                <a href={r.html_url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm transition hover:border-accent/60">
                  <span className="min-w-0">
                    <span className="block truncate font-mono font-semibold">{r.name}</span>
                    {r.description && <span className="block truncate text-xs text-muted">{r.description}</span>}
                  </span>
                  <span className="flex shrink-0 items-center gap-2 text-xs text-muted">
                    {r.language}
                    {r.stargazers_count > 0 && (
                      <span className="flex items-center gap-1">
                        <Star size={12} aria-hidden="true" /> {r.stargazers_count}
                      </span>
                    )}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="mt-auto flex flex-wrap gap-2 pt-6">
        {settings.github && (
          <a href={settings.github} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
            Visit GitHub <ExternalLink size={14} aria-hidden="true" />
          </a>
        )}
        {settings.githubRepo && (
          <a href={settings.githubRepo} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
            Featured repo
          </a>
        )}
      </div>
    </TiltCard>
  );
}

/* ----------------------------- LinkedIn ----------------------------- */
function LinkedinCard({ settings }: { settings: Settings }) {
  const url = settings.linkedin;
  const handle = url.match(/linkedin\.com\/in\/([^/?#]+)/i)?.[1];
  return (
    <TiltCard className="glass flex h-full flex-col rounded-3xl p-6">
      <div className="mb-4 flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#0a66c2]/25 text-[#6fb3ff]">
          <LinkedinIcon className="h-6 w-6" />
        </span>
        <div>
          <h3 className="text-lg font-semibold">LinkedIn</h3>
          {handle && <p className="max-w-[16rem] truncate font-mono text-xs text-muted">in/{handle}</p>}
        </div>
      </div>
      <p className="text-sm text-muted">
        My professional network — connect with me to follow my journey as a developer, see my education and stay in touch for opportunities and collaboration.
      </p>
      <ul className="mt-5 space-y-2 text-sm text-white/85">
        <li className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />Professional profile &amp; education</li>
        <li className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />Open to internships &amp; collaboration</li>
        <li className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />Hackathons &amp; developer community</li>
      </ul>
      <div className="mt-auto pt-6">
        {url ? (
          <a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
            Visit LinkedIn <ExternalLink size={14} aria-hidden="true" />
          </a>
        ) : (
          <p className="text-sm text-muted">Profile link coming soon.</p>
        )}
      </div>
    </TiltCard>
  );
}

/* ----------------------------- LeetCode ----------------------------- */
interface LcData {
  solved: { all: number; easy: number; medium: number; hard: number };
  totals: { easy: number | null; medium: number | null; hard: number | null };
  acceptanceRate: number | null;
  ranking: number | null;
  contest: { rating: number; attended: number; topPercentage: number } | null;
  calendar: { date: string; count: number }[];
}

function LeetCodeCard({ settings }: { settings: Settings }) {
  const url = settings.leetcode;
  const user = url ? getLeetCodeUsername(url) : null;
  const res = useJson<LcData>(user ? "/api/leetcode" : null);

  const rows =
    res.state === "ok"
      ? [
          { label: "Easy", v: res.data.solved.easy, t: res.data.totals.easy, c: "bg-emerald-400" },
          { label: "Medium", v: res.data.solved.medium, t: res.data.totals.medium, c: "bg-amber-400" },
          { label: "Hard", v: res.data.solved.hard, t: res.data.totals.hard, c: "bg-rose-400" },
        ]
      : [];

  return (
    <TiltCard className="glass flex h-full flex-col rounded-3xl p-6">
      <div className="mb-4 flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-amber-400/15 text-amber-300">
          <LeetCodeIcon className="h-6 w-6" />
        </span>
        <div>
          <h3 className="text-lg font-semibold">LeetCode</h3>
          {user && <p className="font-mono text-xs text-muted">@{user}</p>}
        </div>
      </div>
      <p className="text-sm text-muted">My problem-solving profile for Data Structures and Algorithms practice.</p>

      {res.state === "loading" && user && (
        <p className="mt-5 text-sm text-muted" role="status">
          Loading live stats…
        </p>
      )}
      {res.state === "failed" && user && (
        <p className="mt-5 text-sm text-muted">Live stats couldn&apos;t be loaded right now — open my LeetCode profile to see them.</p>
      )}

      {res.state === "ok" && (
        <div className="mt-5">
          <p className="text-4xl font-bold">
            {res.data.solved.all} <span className="text-base font-medium text-muted">problems solved</span>
          </p>
          <ul className="mt-4 space-y-3">
            {rows.map((r) => (
              <li key={r.label}>
                <div className="mb-1 flex justify-between text-xs">
                  <span>{r.label}</span>
                  <span className="font-mono text-muted">
                    {r.v}
                    {r.t ? ` / ${r.t}` : ""}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className={`h-full rounded-full ${r.c}`} style={{ width: `${r.t ? Math.min(100, (r.v / r.t) * 100) : Math.min(100, r.v)}%`, minWidth: r.v > 0 ? "4px" : 0 }} />
                </div>
              </li>
            ))}
          </ul>

          <dl className="mt-4 grid grid-cols-2 gap-2 text-xs">
            {res.data.acceptanceRate !== null && (
              <div className="rounded-lg bg-white/[0.04] p-2">
                <dt className="text-muted">Acceptance rate</dt>
                <dd className="font-mono text-sm">{res.data.acceptanceRate}%</dd>
              </div>
            )}
            {res.data.contest && (
              <div className="rounded-lg bg-white/[0.04] p-2">
                <dt className="text-muted">Contest rating</dt>
                <dd className="font-mono text-sm">{res.data.contest.rating}</dd>
              </div>
            )}
            {res.data.ranking !== null && (
              <div className="rounded-lg bg-white/[0.04] p-2">
                <dt className="text-muted">Global ranking</dt>
                <dd className="font-mono text-sm">#{res.data.ranking.toLocaleString("en-IN")}</dd>
              </div>
            )}
          </dl>

          {res.data.calendar.length > 0 && (
            <div className="mt-4">
              <h4 className="mb-2 font-mono text-xs uppercase tracking-widest text-accent">Submission activity</h4>
              <Heatmap calendar={res.data.calendar} unit="submissions" label={`LeetCode submission activity for ${user}`} />
            </div>
          )}
          <p className="mt-3 text-[11px] text-muted">Live data from LeetCode.</p>
        </div>
      )}

      <div className="mt-auto pt-6">
        {url ? (
          <a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
            Visit LeetCode <ExternalLink size={14} aria-hidden="true" />
          </a>
        ) : (
          <p className="text-sm text-muted">Profile link coming soon.</p>
        )}
      </div>
    </TiltCard>
  );
}

const linkFields: Field[] = [
  { name: "github", label: "GitHub profile URL", type: "url", placeholder: "https://github.com/your-username" },
  { name: "githubRepo", label: "Featured GitHub repository URL", type: "url", placeholder: "https://github.com/your-username/your-repo" },
  { name: "linkedin", label: "LinkedIn profile URL", type: "url", placeholder: "https://www.linkedin.com/in/your-handle" },
  { name: "leetcode", label: "LeetCode profile URL", type: "url", placeholder: "https://leetcode.com/u/your-username/", help: "Live solved counts and activity are loaded from this profile." },
];

export default function CodingProfiles({ settings }: { settings: Settings }) {
  const { save } = useOwner();
  const [editing, setEditing] = useState(false);
  return (
    <Section id="coding" eyebrow="Profiles" title="My Coding Journey" description="Real profiles, real data — nothing is invented. Stats appear only when they can be retrieved.">
      <OwnerToolbar>
        <EditButton label="Edit profile links" onClick={() => setEditing(true)} />
      </OwnerToolbar>
      <div className="grid gap-6 lg:grid-cols-3">
        <div data-reveal>
          <GithubCard settings={settings} />
        </div>
        <div data-reveal data-delay="0.1">
          <LinkedinCard settings={settings} />
        </div>
        <div data-reveal data-delay="0.2">
          <LeetCodeCard settings={settings} />
        </div>
      </div>

      <FormModal
        open={editing}
        title="Edit profile links"
        fields={linkFields}
        initial={{ github: settings.github, githubRepo: settings.githubRepo, linkedin: settings.linkedin, leetcode: settings.leetcode }}
        submitLabel="Save changes"
        onClose={() => setEditing(false)}
        onSubmit={async (v) => save("settings", { ...settings, ...v })}
      />
    </Section>
  );
}
