import type { IconName } from "@/components/ui/icons";

export interface Skill {
  name: string;
  description: string;
}
export interface SkillCategory {
  title: string;
  icon: IconName;
  items: Skill[];
}

// No proficiency percentages on purpose. Add/remove items freely.
export const skillCategories: SkillCategory[] = [
  {
    title: "Programming Languages",
    icon: "code",
    items: [
      { name: "C", description: "Low-level systems language; great for learning memory and fundamentals." },
      { name: "C++", description: "Fast, versatile language widely used for DSA and competitive programming." },
      { name: "Python", description: "Readable general-purpose language for scripting, automation, backend and AI." },
      { name: "Java", description: "Object-oriented language used for enterprise and backend applications." },
      { name: "JavaScript", description: "The language of the web for interactive front ends and Node.js back ends." },
    ],
  },
  {
    title: "Frontend",
    icon: "globe",
    items: [
      { name: "HTML", description: "Semantic markup that gives every web page its structure." },
      { name: "CSS", description: "Styling language for layout, responsiveness and animation." },
      { name: "JavaScript", description: "Adds behaviour and interactivity to the browser." },
      { name: "React", description: "Component-based library for building user interfaces." },
      { name: "Next.js", description: "React framework for routing, rendering and production-ready sites." },
      { name: "Tailwind CSS", description: "Utility-first CSS framework for fast, consistent styling." },
    ],
  },
  {
    title: "Backend",
    icon: "server",
    items: [
      { name: "Python", description: "Powers server-side logic, APIs and automation scripts." },
      { name: "Django", description: "Batteries-included Python web framework with ORM and admin." },
      { name: "Flask", description: "Lightweight Python micro-framework for small services and APIs." },
      { name: "Java Spring Boot", description: "Opinionated Java framework for building REST back ends quickly." },
    ],
  },
  {
    title: "Tools & Other Skills",
    icon: "wrench",
    items: [
      { name: "Git", description: "Distributed version control for tracking and collaborating on code." },
      { name: "GitHub", description: "Hosting, code review and collaboration platform built around Git." },
      { name: "VS Code", description: "Extensible code editor used for day-to-day development." },
      { name: "SQL", description: "Language for querying and managing relational databases." },
      { name: "Data Structures and Algorithms", description: "Core problem-solving toolkit for efficient software." },
      { name: "Verilog", description: "Hardware description language for modelling digital circuits." },
    ],
  },
];
