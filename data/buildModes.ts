import type { BuildMode } from "./types";

export const BUILD_MODES: BuildMode[] = [
  {
    id: "spirit",
    name: "Spirit",
    blurb: "Lean into mystic damage and ability scaling.",
    accent: "from-violet-500 to-fuchsia-700",
  },
  {
    id: "gun",
    name: "Gun",
    blurb: "Weapon damage, fire rate, bullet velocity.",
    accent: "from-amber-500 to-orange-700",
  },
  {
    id: "hybrid",
    name: "Hybrid",
    blurb: "Mix Spirit and Gun for flexible threat.",
    accent: "from-cyan-500 to-violet-700",
  },
  {
    id: "freeform",
    name: "Whatever You Want",
    blurb: "Dealer's choice — play the matchup, not the script.",
    accent: "from-gold-400 to-gold-700",
  },
];

export const BUILD_MODES_BY_ID = Object.fromEntries(
  BUILD_MODES.map((b) => [b.id, b])
);
