import { HEROES_BY_ID } from "@/data/heroes";
import { BUILD_MODES_BY_ID } from "@/data/buildModes";
import { LANES_BY_ID } from "@/data/lanes";
import type { QueueLineupHero, QueuePriority, SpinResult } from "@/data/types";
import { uid } from "@/lib/utils";

/**
 * URL share format (kept tiny for sharing on Twitter/Discord):
 *
 *   /spin?l=haze,abrams,vindicta,seven,kelvin&p=21100&b=gun&la=middle&pb=7
 *
 *   l  = hero ids, comma-separated
 *   p  = per-slot queue priority: 2 = double, 1 = priority, 0 = selected
 *   b  = build mode id
 *   la = lane id
 *   pb = public build number
 *   k  = kind ("c" for challenge, "h" for hero)
 */

const PRIORITY_CHAR: Record<QueuePriority, string> = {
  double: "2",
  priority: "1",
  selected: "0",
};

const CHAR_PRIORITY: Record<string, QueuePriority> = {
  "2": "double",
  "1": "priority",
  "0": "selected",
};

export function encodeResultToParams(result: SpinResult): URLSearchParams {
  const params = new URLSearchParams();
  const lineup = result.lineup ?? (result.hero ? [{ hero: result.hero, queuePriority: "double" as const }] : []);

  if (lineup.length > 0) {
    params.set("l", lineup.map((p) => p.hero.id).join(","));
    params.set("p", lineup.map((p) => PRIORITY_CHAR[p.queuePriority]).join(""));
  }
  if (result.buildMode) params.set("b", result.buildMode.id);
  if (result.lane) params.set("la", result.lane.id);
  if (result.publicBuildNumber) params.set("pb", String(result.publicBuildNumber));
  params.set("k", result.kind === "challenge" ? "c" : "h");
  return params;
}

export function buildShareUrl(result: SpinResult, origin: string): string {
  const params = encodeResultToParams(result);
  return `${origin}/spin?${params.toString()}`;
}

export function decodeParamsToResult(params: URLSearchParams): SpinResult | null {
  const ids = params.get("l")?.split(",").filter(Boolean) ?? [];
  if (ids.length === 0) return null;

  const heroes = ids
    .map((id) => HEROES_BY_ID[id])
    .filter((h): h is NonNullable<typeof h> => Boolean(h));
  if (heroes.length === 0) return null;

  const prios = params.get("p") ?? "";
  const lineup: QueueLineupHero[] = heroes.map((hero, i) => ({
    hero,
    queuePriority: CHAR_PRIORITY[prios[i] ?? ""] ?? "selected",
  }));

  const buildMode = BUILD_MODES_BY_ID[params.get("b") ?? ""];
  const lane = LANES_BY_ID[params.get("la") ?? ""];
  const publicBuildNumber = Number(params.get("pb"));
  const kind: "challenge" | "hero" = params.get("k") === "h" ? "hero" : "challenge";

  const headline = lineup.find((p) => p.queuePriority === "double") ?? lineup[0];

  return {
    id: uid(),
    timestamp: Date.now(),
    kind,
    hero: headline.hero,
    lineup,
    buildMode: buildMode ?? undefined,
    lane: lane ?? undefined,
    publicBuildNumber: Number.isFinite(publicBuildNumber) ? publicBuildNumber : undefined,
  };
}
