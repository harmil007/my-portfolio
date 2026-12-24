export interface AccentTheme {
  name: string;
  dot: string;
  badge: string;
  iconBox: string;
  line: string;
  glow: string;
  hoverBorder: string;
  text: string;
  hoverChip: string;
}

export const ACCENT_PALETTE: AccentTheme[] = [
  {
    name: "coral",
    dot: "bg-orange-500",
    badge:
      "bg-orange-500/12 text-orange-600 dark:text-orange-400 border-orange-500/25",
    iconBox:
      "bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/30",
    line: "bg-orange-500/60",
    glow: "from-orange-500/15 via-transparent to-amber-500/10",
    hoverBorder: "hover:border-orange-500/45",
    text: "text-orange-600 dark:text-orange-400",
    hoverChip:
      "hover:bg-orange-500 hover:text-white dark:hover:bg-orange-500 dark:hover:text-white",
  },
  {
    name: "sky",
    dot: "bg-sky-500",
    badge: "bg-sky-500/12 text-sky-600 dark:text-sky-400 border-sky-500/25",
    iconBox:
      "bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30",
    line: "bg-sky-500/60",
    glow: "from-sky-500/15 via-transparent to-cyan-500/10",
    hoverBorder: "hover:border-sky-500/45",
    text: "text-sky-600 dark:text-sky-400",
    hoverChip:
      "hover:bg-sky-500 hover:text-white dark:hover:bg-sky-500 dark:hover:text-white",
  },
  {
    name: "mint",
    dot: "bg-emerald-500",
    badge:
      "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/25",
    iconBox:
      "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
    line: "bg-emerald-500/60",
    glow: "from-emerald-500/15 via-transparent to-teal-500/10",
    hoverBorder: "hover:border-emerald-500/45",
    text: "text-emerald-600 dark:text-emerald-400",
    hoverChip:
      "hover:bg-emerald-500 hover:text-white dark:hover:bg-emerald-500 dark:hover:text-white",
  },
  {
    name: "amber",
    dot: "bg-amber-500",
    badge:
      "bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/25",
    iconBox:
      "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
    line: "bg-amber-500/60",
    glow: "from-amber-500/15 via-transparent to-yellow-500/10",
    hoverBorder: "hover:border-amber-500/45",
    text: "text-amber-600 dark:text-amber-400",
    hoverChip:
      "hover:bg-amber-500 hover:text-white dark:hover:bg-amber-500 dark:hover:text-white",
  },
  {
    name: "violet",
    dot: "bg-violet-500",
    badge:
      "bg-violet-500/12 text-violet-600 dark:text-violet-400 border-violet-500/25",
    iconBox:
      "bg-violet-500/15 text-violet-600 dark:text-violet-400 border-violet-500/30",
    line: "bg-violet-500/60",
    glow: "from-violet-500/15 via-transparent to-purple-500/10",
    hoverBorder: "hover:border-violet-500/45",
    text: "text-violet-600 dark:text-violet-400",
    hoverChip:
      "hover:bg-violet-500 hover:text-white dark:hover:bg-violet-500 dark:hover:text-white",
  },
  {
    name: "lime",
    dot: "bg-lime-500",
    badge:
      "bg-lime-500/15 text-lime-700 dark:text-lime-400 border-lime-500/30",
    iconBox:
      "bg-lime-500/20 text-lime-700 dark:text-lime-400 border-lime-500/35",
    line: "bg-lime-500/60",
    glow: "from-lime-500/15 via-transparent to-emerald-500/10",
    hoverBorder: "hover:border-lime-500/45",
    text: "text-lime-700 dark:text-lime-400",
    hoverChip:
      "hover:bg-lime-600 hover:text-white dark:hover:bg-lime-500 dark:hover:text-black",
  },
];

export function getAccent(index: number): AccentTheme {
  return ACCENT_PALETTE[index % ACCENT_PALETTE.length];
}
