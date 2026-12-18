import type { Achievement } from "@/data/achievements";
import type { Certificate } from "@/data/certificates";
import type { Project } from "@/data/projects";
import type { SkillCategory } from "@/data/skills";
import type { IconName } from "@/components/ui/icons";

export type { Achievement, Certificate, Project, SkillCategory };

export interface EducationItem {
  id: string;
  level: string;
  title: string;
  field?: string;
  institution: string;
  period?: string;
  details?: string;
  icon: IconName;
}

export interface LearningItem {
  id: string;
  title: string;
  icon: IconName;
  description: string;
}

export interface Settings {
  github: string;
  githubRepo: string;
  linkedin: string;
  leetcode: string;
  email: string;
  phone: string;
  resumePath: string;
}

export interface About {
  intro: string;
  goals: string[];
  facts: { icon: IconName; text: string }[];
}

/** Everything the owner can edit from the website. */
export interface SiteContent {
  settings: Settings;
  about: About;
  education: EducationItem[];
  skills: SkillCategory[];
  projects: Project[];
  certificates: Certificate[];
  achievements: Achievement[];
  learning: LearningItem[];
}

export type ContentKey = keyof SiteContent;
export const CONTENT_KEYS: ContentKey[] = [
  "settings",
  "about",
  "education",
  "skills",
  "projects",
  "certificates",
  "achievements",
  "learning",
];
