/**
 * ALL PROJECTS LIVE HERE. Add a new object to the array and it appears on the site —
 * no component edits needed.
 *
 * status: "completed" | "in-progress" | "concept"
 *   - Be honest: don't mark something "completed" unless it is. Status labels are shown on the cards.
 * github / live: leave undefined (or omit) when there is no link — the button is hidden.
 */
export type ProjectStatus = "completed" | "in-progress" | "concept";

export interface Project {
  id: string;
  name: string;
  category: string;
  status: ProjectStatus;
  statusNote?: string;
  description: string;
  tech: string[];
  features?: string[];
  achievement?: string;
  team?: string[];
  github?: string;
  live?: string;
}

export const projects: Project[] = [
  {
    id: "placement-management",
    name: "Digital Placement Management System",
    category: "Full-Stack / AI",
    status: "in-progress",
    statusNote:
      "Under development — the feature list below describes the project's scope, not a claim that every item is production-ready.",
    description:
      "A college placement management platform designed to simplify placement activities for students and Training and Placement Officers.",
    tech: ["Django", "React", "JavaScript", "Database", "AI integration"],
    features: [
      "Student portal",
      "TPO/Admin portal",
      "Placement drive management",
      "Custom application forms",
      "Student eligibility checking",
      "Placement preparation",
      "AI placement assistant",
      "AI mock interview workflow",
      "Company-wise reports",
    ],
    github: "https://github.com/amitnaganuri/PROJECTS",
  },
  {
    id: "ai-folder-organization",
    name: "AI Folder Organization",
    category: "AI / Automation",
    status: "completed",
    description:
      "An intelligent file organization application designed to automatically organize documents such as PDFs and Excel files.",
    tech: ["Python", "AI", "File Automation"],
    achievement: "First Prize – Mini Hackathon",
    team: ["Aditya Magadum", "Pratik Balgurgi", "Sujay Sambhaji", "Amit Naganuri"],
  },
  {
    id: "josue-roofing",
    name: "Josue Roofing Website",
    category: "Web Development",
    status: "completed",
    description: "A modern roofing company website developed as a web development project.",
    tech: ["Next.js", "Tailwind CSS", "Stitch", "Antigravity"],
    github: "https://github.com/amitnaganuri/josue-roofing",
  },
  {
    id: "coffee-shop",
    name: "Coffee Shop Website",
    category: "Web Development",
    status: "completed",
    description:
      "A modern coffee shop website that displays available beverages, menu items, tea selections, and customer preferences.",
    tech: ["HTML", "CSS", "JavaScript", "Java Spring Boot"],
  },
  {
    id: "ultimate-focus",
    name: "Ultimate Focus App",
    category: "Productivity / Concept",
    status: "concept",
    statusNote: "Concept stage — this is an idea and design direction, not a working application yet.",
    description:
      "A productivity application concept designed to help students reduce distractions from applications and short-form content.",
    tech: ["Concept"],
    features: ["Distraction management", "Focus reminders", "Motivational messages", "Productivity improvement"],
  },
  {
    id: "instagram-media-downloader",
    name: "Instagram Media Downloader",
    category: "Web / Automation",
    status: "in-progress",
    description: "A Flask-based media downloading project discussed during my development journey.",
    tech: ["Python", "Flask", "Frontend Integration"],
  },
];

export const statusLabels: Record<ProjectStatus, string> = {
  completed: "Completed",
  "in-progress": "In Progress",
  concept: "Concept",
};
