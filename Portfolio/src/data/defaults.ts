import type { SiteContent } from "@/lib/types";
import { slugify } from "@/lib/profile";
import { achievements } from "./achievements";
import { certificates } from "./certificates";
import { learning } from "./learning";
import { personal } from "./personal";
import { projects } from "./projects";
import { skillCategories } from "./skills";
import { socialLinks } from "./socialLinks";

/** Built-in content. Edits made on the website are stored separately and override these. */
export function getDefaults(): SiteContent {
  return {
    settings: { ...socialLinks },
    about: { intro: personal.intro, goals: [...personal.goals], facts: personal.facts.map((f) => ({ ...f })) },
    education: personal.education.map((e) => ({ id: slugify(e.title), ...e })),
    skills: skillCategories.map((c) => ({ ...c, items: c.items.map((i) => ({ ...i })) })),
    projects: projects.map((p) => ({ ...p })),
    certificates: certificates.map((c) => ({ ...c })),
    achievements: achievements.map((a) => ({ ...a })),
    learning: learning.map((l) => ({ id: slugify(l.title), ...l })),
  };
}
