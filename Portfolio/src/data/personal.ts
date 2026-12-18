import type { IconName } from "@/components/ui/icons";

export const personal = {
  name: "Amit Naganuri",
  logo: "Amit Naganuri",
  title: "Software Developer | CSE Student | Problem Solver",
  shortTitle: "Software Developer",
  location: "Karnataka, India",

  siteTitle: "Amit Naganuri | Software Developer & CSE Student",
  siteDescription:
    "Explore Amit Naganuri's developer portfolio, software projects, technical skills, coding profiles, achievements, and development journey.",

  hero: {
    heading: "Hey, I'm",
    headingName: "Amit Naganuri.",
    subheading: "Building Digital Experiences Through Code.",
    description:
      "I'm a Computer Science Engineering student passionate about software development, full-stack engineering, and solving real-world problems.",
  },

  intro:
    "Hello, I'm Amit Naganuri, a Computer Science Engineering student passionate about software development, problem-solving, and building technology-driven solutions. I enjoy transforming ideas into practical applications, exploring new technologies, and continuously improving my programming skills.",

  facts: [
    { icon: "graduation" as IconName, text: "Computer Science Engineering student" },
    { icon: "code" as IconName, text: "Passionate about programming" },
    { icon: "layers" as IconName, text: "Interested in full-stack development" },
    { icon: "brain" as IconName, text: "Interested in AI and automation" },
    { icon: "target" as IconName, text: "Practicing Data Structures and Algorithms" },
    { icon: "rocket" as IconName, text: "Interested in hackathons and practical projects" },
  ],

  goals: [
    "Become a skilled software engineer",
    "Improve Data Structures and Algorithms",
    "Develop full-stack applications",
    "Explore Artificial Intelligence",
    "Build useful real-world software projects",
  ],

  // No grades, percentages or dates on purpose — add them here only if you want to.
  education: [
    {
      level: "Undergraduate",
      title: "Bachelor of Engineering",
      field: "Computer Science and Engineering",
      institution: "Hirasugar Institute of Technology, Nidasoshi",
      icon: "graduation" as IconName,
    },
    {
      level: "Pre-University",
      title: "Pre-University Education",
      field: "",
      institution: "SJPN PU College, Nidasoshi",
      icon: "school" as IconName,
    },
  ],
};
