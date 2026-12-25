import type { SourceId } from "@/lib/skills";

const en = {
  site: {
    name: "Luong Hieu Trinh",
    title: "Luong Hieu Trinh | Mechatronics Engineering Student",
    description:
      "The engineering projects, experience, and technical work of RMIT mechatronics student Luong Hieu Trinh.",
  },
  header: {
    skipToContent: "Skip to content",
    primaryNavigation: "Primary navigation",
    projects: "Projects",
    experience: "Experience",
    skills: "Skills",
    contact: "Contact",
  },
  languageSwitch: {
    label: "Language",
    en: { short: "EN", name: "English" },
    vi: { short: "VI", name: "Tiếng Việt" },
  },
  hero: {
    eyebrow: "Mechatronics engineering student",
    intro:
      "Working across product design, manufacturing, electronics and software to build robotics.",
    exploreWork: "Explore my work",
  },
  about: {
    portraitAlt: "Portrait of Luong Hieu Trinh",
    links: "Contact links",
  },
  projects: {
    eyebrow: "02 / Projects",
    heading: "Personal Projects",
    empty: "No projects published yet.",
    boardHint: "Move across to take it apart. Press to open.",
    takeApart: "Take it apart",
    illustration: "Simplified illustration, not the original CAD.",
    fullStory: "Read the full story",
    previous: "Previous",
    next: "Next",
    close: "Close",
  },
  experience: {
    eyebrow: "03 / Experience",
    heading: "Learning by making",
    professional: "Professional experience",
    seeSkills: "See these in the skill graph",
    education: {
      school: "RMIT University",
      label: "Education",
      degree:
        "Bachelor of Engineering (Advanced Manufacturing and Mechatronics) (Honours)",
      period: "Jul 2025 - Jun 2029",
      summary:
        "Coursework includes advanced mathematics, mechanical design, materials and mechanics, and design for assembly and automation. I participate in Advanced RMIT Competitive Robotics, RUASRT, and RMIT Rover Payload, and I am a member of Engineers Australia.",
    },
    roles: [
      {
        period: "Aug 2026 - Dec 2026",
        role: "Research Assistant",
        id: "haemograph" as SourceId,
        organization: "Haemograph",
        location: "Moonee Ponds, VIC",
        summary:
          "Supported research and development of a biomedical device prototype, working across mechanical design, electronics and Python image analysis.",
      },
      {
        period: "May 2026 - Nov 2026",
        role: "Product Design Intern",
        id: "electra" as SourceId,
        organization: "ElectraWireless",
        location: "Remote",
        summary:
          "Led mechanical design for four wireless kitchen appliances, producing SolidWorks models and technical drawings. Worked with the electrical team to integrate wireless power, wrote a research paper, and drafted patent documentation.",
      },
      {
        period: "Dec 2025 - Present",
        role: "IT and Digital Systems Support Volunteer",
        id: "voteguard" as SourceId,
        organization: "VoteGuard International Ltd.",
        location: "Claymore, NSW",
        summary:
          "Maintaining the organization's WordPress website, troubleshooting email, hosting, and DNS issues, and supporting cloud file management and cybersecurity protocols.",
      },
      {
        period: "Nov 2025 - Feb 2026",
        role: "CNC Machine Operator",
        id: "pointprecision" as SourceId,
        organization: "Point Precision Engineering Pty Ltd.",
        location: "Nunawading, VIC",
        summary:
          "Built hands-on experience across CNC machining workflows, manufacturing a product with SolidWorks and Mastercam while learning precision production and assembly techniques.",
      },
      {
        period: "Jan 2024 - Aug 2025",
        role: "Tournament Leader and Event Organizer",
        id: "cas" as SourceId,
        organization: "IB CAS Tournament Leadership and Fundraising",
        location: "Ho Chi Minh City, VN",
        summary:
          "Organized chess and badminton tournaments for more than 100 participants, coordinating logistics and volunteers while raising approximately AUD $1,000 for local charities.",
      },
    ],
  },
  skills: {
    eyebrow: "01 / Skills",
    heading: "Skill graph",
    guide:
      "Bigger dots are stronger skills; hollow dots are not rated yet. Pick a project or job to see what it took.",
    explore: "Explore the full skill graph",
    collapse: "Show less",
    disciplineCount: "disciplines",
    jobCount: "roles",
    projectCount: "projects",
    byLevel: "Skills by discipline and level",
    view: "View",
    views: { graph: "Graph", tree: "Skill tree", bars: "Bars" },
    discipline: "Discipline",
    sourceKinds: { project: "Projects", job: "Experience" },
    level: "Level",
    levelShort: "Lv",
    unrated: "Not rated",
    unratedMeaning: "On my list, but I have not rated it yet.",
    levels: [
      {
        name: "Aware",
        meaning: "I know what it's for; courses or tutorials only",
      },
      { name: "Beginner", meaning: "Used it with guidance or in one project" },
      {
        name: "Proficient",
        meaning: "Use it on my own; shipped it in a project or job",
      },
      {
        name: "Advanced",
        meaning:
          "Designed with it across several projects or jobs; can teach it",
      },
      { name: "Expert", meaning: "The person others come to for it" },
    ],
    search: "Search skills or projects",
    sorts: {
      high: "High to low",
      low: "Low to high",
      name: "A to Z",
      discipline: "By discipline",
    },
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    clear: "Clear selection",
    related: "Connected skills",
    usedIn: "Used in",
    notUsed: "Not used in a project yet.",
    skillCount: "skills",
    openProject: "Open project",
    overviewTitle: "Select a skill or project",
    overviewBody:
      "See its rating, the skills it connects to, and where I used it. Zoom in, then drag to move around.",
    byDiscipline: "Average level and number of skills",
    strongest: "Strongest skills",
    learningNext: "Still building or not rated yet",
  },
  contact: {
    eyebrow: "04 / Contact",
    heading: "Let's build something useful.",
    intro:
      "Have a project, role, or collaboration in mind? Email me directly or connect with me online.",
    labels: {
      email: "Email",
      linkedin: "LinkedIn",
      github: "GitHub",
      phone: "Phone",
    },
  },
  resume: {
    open: "View resume",
    title: "Luong Hieu Trinh - Resume",
    pages: "1 page",
    close: "Close resume preview",
    openPdf: "Open PDF",
    download: "Download",
    openInNewTab: "Open resume PDF in a new tab",
    previewAlt: "Preview of Luong Hieu Trinh's resume",
  },
  project: {
    breadcrumb: "Breadcrumb",
    projects: "Projects",
    back: "Back to projects",
    untranslated: null as string | null,
  },
  og: {
    homeTagline: "Mechatronics engineering · RMIT",
    projectTagline: (year: string) => `Project · ${year} · Luong Hieu Trinh`,
  },
};

export type Dictionary = typeof en;

export default en;
