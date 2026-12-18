import { personal } from "@/data/personal";
import type { Settings } from "@/lib/types";
import OwnerLink from "./owner/OwnerLink";
import SocialLinks from "./ui/SocialLinks";

const nav = [
  ["Home", "#home"],
  ["About", "#about"],
  ["Education", "#education"],
  ["Skills", "#skills"],
  ["Projects", "#projects"],
  ["Certificates", "#certificates"],
  ["Achievements", "#achievements"],
  ["Coding Profiles", "#coding"],
  ["Contact", "#contact"],
];

export default function Footer({ settings }: { settings: Settings }) {
  return (
    <footer className="border-t border-white/10 bg-surface/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-3">
        <div>
          <p className="text-lg font-bold">
            Amit <span className="text-gradient">Naganuri</span>
          </p>
          <p className="text-sm text-muted">{personal.shortTitle}</p>
        </div>

        <nav aria-label="Footer navigation">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
            {nav.map(([label, href]) => (
              <li key={href}>
                <a href={href} className="inline-block py-1.5 text-muted transition hover:text-white">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:justify-self-end">
          <SocialLinks settings={settings} />
        </div>
      </div>
      <div className="border-t border-white/10 px-5 py-6 text-center text-sm text-muted">
        <p>Designed and developed with passion by Amit Naganuri.</p>
        <p className="mt-1">
          © {new Date().getFullYear()} {personal.name}. All rights reserved.
        </p>
        <OwnerLink />
      </div>
    </footer>
  );
}
