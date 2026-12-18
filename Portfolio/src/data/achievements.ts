import type { IconName } from "@/components/ui/icons";

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: IconName;
  highlight?: string;
}

// No marks, ranks or percentages are included on purpose.
export const achievements: Achievement[] = [
  {
    id: "hackathon-first-prize",
    title: "First Prize – Mini Hackathon",
    description: "Won first prize for the AI Folder Organization project, built together with a team.",
    icon: "trophy",
    highlight: "1st Prize",
  },
  {
    id: "mirae-scholarship",
    title: "Mirae Asset Scholarship",
    description: "Awarded the Mirae Asset Scholarship worth ₹40,000.",
    icon: "medal",
    highlight: "₹40,000",
  },
  {
    id: "academic",
    title: "Academic Achievements",
    description: "Academic achievements in SSLC and PUC.",
    icon: "award",
    highlight: "SSLC & PUC",
  },
];
