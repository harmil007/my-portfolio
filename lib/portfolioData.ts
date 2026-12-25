import { RESUME_URL } from "./constants";

export type DestinationId =
  | "start"
  | "experience"
  | "skills"
  | "projects"
  | "achievements"
  | "contact";

export interface RoadDestination {
  id: DestinationId;
  code: string;
  title: string;
  shortLabel: string;
  subtitle: string;
  t: number;
  km: string;
  accentHex: string;
  signSide: "left" | "right";
}

export const ROAD_DESTINATIONS: RoadDestination[] = [
  {
    id: "start",
    code: "01",
    title: "HARMIL'S JOURNEY OF DEVELOPMENT",
    shortLabel: "Start",
    subtitle: "The Career Highway • Introduction & Profile",
    t: 0.04,
    km: "0.0",
    accentHex: "#ea580c",
    signSide: "right",
  },
  {
    id: "experience",
    code: "02",
    title: "EXPERIENCE INTERCHANGE",
    shortLabel: "Experience",
    subtitle: "Career Timeline & Delivery",
    t: 0.2,
    km: "1.5",
    accentHex: "#0284c7",
    signSide: "left",
  },
  {
    id: "skills",
    code: "03",
    title: "SKILLS INTERCHANGE",
    shortLabel: "Skills",
    subtitle: "Frontend & UI Architecture",
    t: 0.38,
    km: "2.9",
    accentHex: "#059669",
    signSide: "right",
  },
  {
    id: "projects",
    code: "04",
    title: "PROJECT JUNCTION",
    shortLabel: "Projects",
    subtitle: "Web Platforms & Mobile Games",
    t: 0.59,
    km: "4.5",
    accentHex: "#7c3aed",
    signSide: "left",
  },
  {
    id: "achievements",
    code: "05",
    title: "ACHIEVEMENT POINT",
    shortLabel: "Achievements",
    subtitle: "Impact & Engineering Milestones",
    t: 0.85,
    km: "6.5",
    accentHex: "#d97706",
    signSide: "right",
  },
  {
    id: "contact",
    code: "06",
    title: "FINAL DESTINATION",
    shortLabel: "Contact",
    subtitle: "Connect, Resume & Links",
    t: 0.94,
    km: "7.2",
    accentHex: "#65a30d",
    signSide: "right",
  },
];

export const PROFILE_DATA = {
  name: "Harmil Goti",
  initials: "HG",
  role: "Frontend & React Native Developer",
  experienceYears: "4+ Years",
  headline: "Turning ideas into beautiful, scalable digital experiences.",
  tagline: "Building experiences, one milestone at a time.",
  summary:
    "Frontend & React Native Developer with 4+ years of experience building scalable, SEO-optimized, high-performance web applications with React.js, Next.js, and TypeScript, alongside production Android puzzle games published on Google Play.",
  location: "Surat, Gujarat, India",
  email: "harmilgoti0@gmail.com",
  github: "https://github.com/harmil007",
  linkedin: "https://www.linkedin.com/in/harmilgoti",
  resumeUrl: RESUME_URL,
  studioName: "OcenSoft",
  studioEmail: "ocensoft@gmail.com",
};

export const EXPERIENCE_DATA = [
  {
    role: "Frontend Web Developer",
    company: "Dignizant Technologies LLP",
    period: "Aug 2022 – Jan 2026",
    location: "Surat, India (Remote & International Clients)",
    highlights: [
      "Engineered scalable production web applications using React.js, Next.js, and TypeScript across 8+ enterprise and client products.",
      "Led frontend delivery for Sweden-based SaaS clients (Rukkor AB), maintaining 100% alignment with international code quality standards.",
      "Architected modular UI component libraries with Tailwind CSS and Ant Design, accelerating feature delivery across teams.",
      "Elevated search visibility and user retention by optimizing Core Web Vitals, bundle splitting, and technical SEO.",
      "Collaborated across 50+ Agile sprints with designers and backend engineers to deliver responsive, user-centric interfaces.",
    ],
  },
  {
    role: "Indie Mobile Game & Product Developer",
    company: "OceanSoft & Personal Products",
    period: "Mar 2026 – Present",
    location: "Google Play Store & Web",
    highlights: [
      "Designed, built, and published 3 production Android puzzle games (Fill the Box, Light the Lamp, Word Search Legends) using React Native and Expo.",
      "Created TailwindThemeMaker, a Next.js + AI theme variable generator achieving 100 Lighthouse SEO and 91% Performance.",
      "Managed end-to-end product lifecycles from UI/UX design and procedural game engines to Expo EAS builds and Play Console releases.",
    ],
  },
];

export const SKILLS_GROUPS = [
  {
    title: "Frontend Core",
    color: "#0284c7",
    items: [
      "React.js",
      "Next.js",
      "TypeScript",
      "JavaScript (ES6+)",
      "HTML5",
      "CSS3",
      "React Native",
      "Expo",
    ],
  },
  {
    title: "UI Engineering",
    color: "#059669",
    items: [
      "Tailwind CSS (v4)",
      "Ant Design",
      "Material UI",
      "Chakra UI",
      "shadcn/ui",
      "LESS",
      "Framer Motion",
      "Responsive Design",
    ],
  },
  {
    title: "State & Real-Time",
    color: "#7c3aed",
    items: [
      "Redux Toolkit",
      "Zustand",
      "WebSockets",
      "REST APIs",
      "LiveKit",
      "i18n",
    ],
  },
  {
    title: "Architecture & Quality",
    color: "#ea580c",
    items: [
      "Frontend Architecture",
      "Core Web Vitals",
      "Technical SEO",
      "Performance Optimization",
      "Git & GitHub",
      "AI-Assisted Workflows",
    ],
  },
];

export interface ShowcaseProject {
  title: string;
  category: "Web Platform" | "Developer Tool" | "Mobile Game";
  img: string;
  description: string;
  challenge: string;
  contribution: string;
  tech: string[];
  liveUrl?: string;
  badge: string;
}

export const SHOWCASE_PROJECTS: ShowcaseProject[] = [
  {
    title: "TailwindThemeMaker",
    category: "Developer Tool",
    img: "/images/tailwindthememaker_2026.jpg",
    description:
      "A visual Tailwind CSS v4 theme and design-token generator helping developers and designers preview, customize, and export CSS variables and Figma JSON.",
    challenge:
      "Generating accessible dark/light token pairs and extracting cohesive palettes from images/prompts in real time.",
    contribution:
      "Built the entire Next.js + Supabase app, AI palette extraction, semantic token engine, and achieved 100 Lighthouse SEO.",
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase", "shadcn/ui"],
    liveUrl: "https://tailwindthememaker.com",
    badge: "100+ PRs • SEO",
  },
  {
    title: "Rukkorverse",
    category: "Web Platform",
    img: "/images/rukkor_ss.png",
    description:
      "A real-time collaborative workspace platform inspired by Slack and Google Meet, featuring hybrid REST + WebSocket sync, LiveKit calls, and Mistral AI assistance.",
    challenge:
      "Keeping multi-view boards, channel messages, and live audio/video rooms synchronized across 10+ languages.",
    contribution:
      "Architected the frontend from scratch (74+ PRs), integrated LiveKit meetings, WebSockets, and i18n localization.",
    tech: [
      "React",
      "TypeScript",
      "Redux Toolkit",
      "WebSockets",
      "LiveKit",
      "Ant Design",
    ],
    liveUrl: "https://app.rukkor.com",
    badge: "74+ PRs • Sweden SaaS",
  },
  {
    title: "Geometra",
    category: "Web Platform",
    img: "/images/geometra_ss.webp",
    description:
      "Enterprise construction management and 2D/3D takeoff estimation platform used by 8,000+ construction professionals.",
    challenge:
      "Rendering and filtering 4,000+ PDF blueprint annotations without UI lag during live cost estimation.",
    contribution:
      "Led the frontend redesign (134+ PRs), built reusable annotation templates, and cut search latency by 50%+.",
    tech: [
      "React",
      "JavaScript",
      "PDFTron SDK",
      "Ant Design",
      "Reflux",
      "i18n",
    ],
    liveUrl: "https://geometra.rukkor.com",
    badge: "134+ PRs • 8,000+ Users",
  },
  {
    title: "Fill the Box: Block Puzzles",
    category: "Mobile Game",
    img: "/images/fill_the_box_new.png",
    description:
      "An offline-first Android puzzle platform uniting Number Flow, Line Connect, and Shape Fit gameplay engines with infinite procedural levels.",
    challenge:
      "Delivering smooth 60fps touch path-drawing and procedural level generation across mid-range Android devices.",
    contribution:
      "Designed and developed the complete React Native + Expo app, offline persistence, AdMob, and Play Console releases.",
    tech: ["React Native", "Expo", "TypeScript", "Procedural Levels", "AdMob"],
    liveUrl:
      "https://play.google.com/store/apps/details?id=com.ocensoft.fillthebox",
    badge: "Google Play • OcenSoft",
  },
  {
    title: "Light the Lamp: Logic Puzzle",
    category: "Mobile Game",
    img: "/images/light_the_lamp_banner_new.png",
    description:
      "A neon circuit logic puzzle game with handcrafted levels, endless procedural puzzles, daily challenges, and smart hints.",
    challenge:
      "Rendering crisp glowing wire circuits and smooth animations with React Native Skia.",
    contribution:
      "Built custom Skia circuit rendering, haptic/audio feedback, offline state, and automated Expo EAS releases.",
    tech: ["React Native", "Expo", "TypeScript", "React Native Skia"],
    liveUrl:
      "https://play.google.com/store/apps/details?id=com.ocensoft.lightthelamp&pcampaignid=web_share",
    badge: "Google Play • OcenSoft",
  },
  {
    title: "Word Search Legends",
    category: "Mobile Game",
    img: "/images/word_search.png",
    description:
      "An educational word search puzzle game celebrating historical pioneers with collectible Discovery Cards, streaks, and customizable themes.",
    challenge:
      "Generating balanced, replayable letter grids with progressive difficulty and zero lag on touch drag.",
    contribution:
      "Designed the UI, procedural word-grid generator, theme shop, and Play Store release pipeline.",
    tech: ["React Native", "Expo", "TypeScript", "Offline Play"],
    liveUrl:
      "https://play.google.com/store/apps/details?id=com.ocensoft.wordsearchlegends",
    badge: "Google Play • OcenSoft",
  },
];

export const ACHIEVEMENTS_DATA = [
  {
    metric: "300+ PRs",
    title: "Production SaaS & Product Delivery",
    description:
      "Shipped 74+ PRs on Rukkorverse, 134+ PRs on Geometra, and 100+ PRs on TailwindThemeMaker with strict code review standards.",
  },
  {
    metric: "50%+ Faster",
    title: "Measurable Performance Optimization",
    description:
      "Cut search and filter latency by over 50% on 4,000+ blueprint annotations and achieved 100 Lighthouse SEO on TailwindThemeMaker.",
  },
  {
    metric: "8,000+ Users",
    title: "International Client Impact",
    description:
      "Led frontend redesigns and 10+ language i18n rollouts for Sweden-based SaaS platforms serving thousands of daily professionals.",
  },
  {
    metric: "3 Live Apps",
    title: "Independent Product & Game Publishing",
    description:
      "Designed, engineered, and published 3 complete React Native puzzle games on Google Play under OcenSoft alongside TailwindThemeMaker.",
  },
];

export interface RoadBillboardData {
  id: string;
  destinationId: DestinationId;
  t: number;
  side: "left" | "right";
  tag: string;
  title: string;
  body: string;
  footer?: string;
  img?: string;
  accentHex: string;
}

export const ROAD_BILLBOARDS: RoadBillboardData[] = [
  {
    id: "bb-start",
    destinationId: "start",
    t: 0.095,
    side: "right",
    tag: "Profile • 4+ Years",
    title: PROFILE_DATA.name,
    body: "Frontend & React Native Developer crafting fast, SEO-ready web apps and mobile games.",
    footer: "React.js • Next.js • TypeScript • Click to View Profile",
    accentHex: "#ea580c",
  },
  ...EXPERIENCE_DATA.map((exp, idx) => ({
    id: `bb-exp-${idx}`,
    destinationId: "experience" as const,
    t: 0.25 + idx * 0.065,
    side: (idx % 2 === 0 ? "left" : "right") as "left" | "right",
    tag: exp.period,
    title: exp.role,
    body: `${exp.company} - ${exp.highlights[0]}`,
    footer: exp.location,
    accentHex: "#0284c7",
  })),
  ...SKILLS_GROUPS.map((group, idx) => ({
    id: `bb-skill-${idx}`,
    destinationId: "skills" as const,
    t: 0.425 + idx * 0.04,
    side: (idx % 2 === 0 ? "right" : "left") as "left" | "right",
    tag: `Skill Stack 0${idx + 1}`,
    title: group.title,
    body: group.items.join(" • "),
    footer: "Click billboard to inspect full skills",
    accentHex: group.color,
  })),
  ...SHOWCASE_PROJECTS.map((proj, idx) => ({
    id: `bb-proj-${idx}`,
    destinationId: "projects" as const,
    t: 0.635 + idx * 0.035,
    side: (idx % 2 === 0 ? "left" : "right") as "left" | "right",
    tag: `${proj.category} • ${proj.badge}`,
    title: proj.title,
    body: proj.description,
    footer: proj.tech.slice(0, 4).join(" • "),
    img: proj.img,
    accentHex: "#7c3aed",
  })),
  ...ACHIEVEMENTS_DATA.slice(0, 2).map((ach, idx) => ({
    id: `bb-ach-${idx}`,
    destinationId: "achievements" as const,
    t: 0.88 + idx * 0.03,
    side: (idx % 2 === 0 ? "right" : "left") as "left" | "right",
    tag: ach.metric,
    title: ach.title,
    body: ach.description,
    footer: "Click to view all 4 achievements",
    accentHex: "#d97706",
  })),
  {
    id: "bb-contact",
    destinationId: "contact",
    t: 0.968,
    side: "right",
    tag: "Open to Remote Roles",
    title: "Let's Build Together",
    body: `Email: ${PROFILE_DATA.email} | GitHub: github.com/harmil007`,
    footer: "Click to open Contact, LinkedIn & Resume",
    accentHex: "#65a30d",
  },
];
