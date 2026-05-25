import type { Lane } from "./types";

export const LANES: Lane[] = [
  {
    id: "left",
    name: "Left Lane",
    blurb: "Hold the west — set the early tempo.",
    accent: "from-cyan-500 to-blue-800",
  },
  {
    id: "middle",
    name: "Middle Lane",
    blurb: "Solo route — own your tower or get punished.",
    accent: "from-amber-500 to-rose-700",
  },
  {
    id: "right",
    name: "Right Lane",
    blurb: "Hold the east — bully or be bullied.",
    accent: "from-violet-500 to-purple-800",
  },
];

export const LANES_BY_ID = Object.fromEntries(LANES.map((l) => [l.id, l]));
