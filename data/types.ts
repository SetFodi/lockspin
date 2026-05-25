export const ARCHETYPES = [
  "Tank / Brawler",
  "Assassin",
  "Marksman",
  "Spirit / Mystic",
  "Support / Utility",
  "Mobility",
  "Area Control",
  "Sniper / Poke",
  "Initiator",
  "Duelist",
] as const;

export type Archetype = (typeof ARCHETYPES)[number];

export type Hero = {
  id: string;
  name: string;
  initials: string;
  archetypes: Archetype[];
  accent: string; // tailwind gradient classes "from-x to-y"
  glyph: string; // a tone/element keyword used for the rune card mood
};

export type Priority = "normal" | "priority" | "double";

export const PRIORITY_WEIGHTS: Record<Priority, number> = {
  normal: 1,
  priority: 2,
  double: 4,
};

export const PRIORITY_LABEL: Record<Priority, string> = {
  normal: "Normal",
  priority: "Priority",
  double: "Double",
};

export type QueuePriority = "selected" | "priority" | "double";

export const QUEUE_PRIORITY_LABEL: Record<QueuePriority, string> = {
  selected: "Selected",
  priority: "1x Priority",
  double: "2x Priority",
};

export const QUEUE_PRIORITY_WEIGHT: Record<QueuePriority, number> = {
  selected: 0,
  priority: 1,
  double: 2,
};

export type QueueLineupHero = {
  hero: Hero;
  queuePriority: QueuePriority;
};

export type BuildMode = {
  id: string;
  name: string;
  blurb: string;
  accent: string;
};

export type Lane = {
  id: string;
  name: string;
  blurb: string;
  accent: string;
};

export type SpinResult = {
  id: string;
  timestamp: number;
  kind: "hero" | "challenge" | "build" | "lane";
  hero?: Hero;
  priority?: Priority;
  lineup?: QueueLineupHero[];
  buildMode?: BuildMode;
  lane?: Lane;
  publicBuildNumber?: number;
};
