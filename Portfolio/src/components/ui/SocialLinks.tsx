import type { Settings } from "@/lib/types";
import { GithubIcon, LeetCodeIcon, LinkedinIcon } from "./icons";

/** Renders only the profiles that have a URL set. */
export default function SocialLinks({ settings, className = "" }: { settings: Settings; className?: string }) {
  const items = [
    { label: "GitHub", href: settings.github, Icon: GithubIcon },
    { label: "LinkedIn", href: settings.linkedin, Icon: LinkedinIcon },
    { label: "LeetCode", href: settings.leetcode, Icon: LeetCodeIcon },
  ].filter((i) => i.href);

  return (
    <ul className={`flex items-center gap-3 ${className}`}>
      {items.map(({ label, href, Icon }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${label} profile (opens in a new tab)`}
            title={label}
            className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/5 text-white/80 transition hover:-translate-y-0.5 hover:border-accent/70 hover:bg-accent/10 hover:text-white"
          >
            <Icon className="h-5 w-5" />
          </a>
        </li>
      ))}
    </ul>
  );
}
