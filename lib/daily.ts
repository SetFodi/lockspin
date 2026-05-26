import { HEROES } from "@/data/heroes";
import { BUILD_MODES } from "@/data/buildModes";
import { LANES } from "@/data/lanes";
import type { SpinResult } from "@/data/types";
import {
  pickQueueLineup,
  pickOne,
  pickRandomBuildNumber,
  rngFromSeed,
} from "@/lib/random";
import { uid } from "@/lib/utils";

/** YYYY-MM-DD in the user's local timezone — gives a fresh roll at midnight. */
export function todayKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Deterministic Full Challenge for the given date. Same seed everywhere so
 * everyone sees the same daily.
 */
export function buildDailyChallenge(dateKey: string = todayKey()): SpinResult {
  const seed = `lockspin:daily:${dateKey}`;
  const rand = rngFromSeed(seed);

  const lineup = pickQueueLineup(HEROES, { count: 5, rand });
  const buildMode = pickOne(BUILD_MODES, rand);
  const lane = pickOne(LANES, rand);
  const publicBuildNumber = pickRandomBuildNumber(1, 10, rand);
  const headline =
    lineup.find((p) => p.queuePriority === "double")?.hero ?? lineup[0]?.hero;

  return {
    id: uid(),
    timestamp: Date.now(),
    kind: "challenge",
    hero: headline,
    lineup,
    buildMode,
    lane,
    publicBuildNumber,
    seed,
  };
}
