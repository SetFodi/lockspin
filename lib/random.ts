import {
  PRIORITY_WEIGHTS,
  type Hero,
  type Priority,
  type QueueLineupHero,
  type QueuePriority,
} from "@/data/types";

export type WeightedHero = { hero: Hero; priority: Priority };

/**
 * Pick a hero from a weighted pool. Normal=1, Priority=2, Double=4.
 * Optionally exclude an `avoidId` (e.g., the previous spin) — if avoiding
 * would empty the pool, the avoidance is ignored.
 */
export function pickWeightedHero(
  pool: WeightedHero[],
  opts: { avoidId?: string; weighted?: boolean } = {}
): Hero | null {
  if (pool.length === 0) return null;

  let candidates = pool;
  if (opts.avoidId && pool.length > 1) {
    const filtered = pool.filter((p) => p.hero.id !== opts.avoidId);
    if (filtered.length > 0) candidates = filtered;
  }

  if (opts.weighted === false) {
    return candidates[Math.floor(Math.random() * candidates.length)].hero;
  }

  const total = candidates.reduce(
    (sum, p) => sum + PRIORITY_WEIGHTS[p.priority],
    0
  );
  let roll = Math.random() * total;
  for (const entry of candidates) {
    roll -= PRIORITY_WEIGHTS[entry.priority];
    if (roll <= 0) return entry.hero;
  }
  return candidates[candidates.length - 1].hero;
}

export function pickWeightedHeroes(
  pool: WeightedHero[],
  count: number,
  opts: { avoidId?: string; weighted?: boolean } = {}
): WeightedHero[] {
  if (pool.length === 0 || count <= 0) return [];

  let candidates = [...pool];
  if (opts.avoidId && pool.length > count) {
    const filtered = candidates.filter((p) => p.hero.id !== opts.avoidId);
    if (filtered.length >= count) candidates = filtered;
  }

  const picks: WeightedHero[] = [];
  const targetCount = Math.min(count, candidates.length);

  while (picks.length < targetCount && candidates.length > 0) {
    const index =
      opts.weighted === false
        ? Math.floor(Math.random() * candidates.length)
        : pickWeightedIndex(candidates);
    const [picked] = candidates.splice(index, 1);
    picks.push(picked);
  }

  return picks;
}

export function pickHeroes(
  pool: Hero[],
  count: number,
  opts: { avoidId?: string } = {}
): Hero[] {
  if (pool.length === 0 || count <= 0) return [];

  let candidates = [...pool];
  if (opts.avoidId && pool.length > count) {
    const filtered = candidates.filter((hero) => hero.id !== opts.avoidId);
    if (filtered.length >= count) candidates = filtered;
  }

  return shuffle(candidates).slice(0, Math.min(count, candidates.length));
}

export function pickQueueLineup(
  pool: Hero[],
  opts: { count?: number; avoidId?: string } = {}
): QueueLineupHero[] {
  const count = opts.count ?? 5;
  const picks = pickHeroes(pool, count, opts);
  if (picks.length === 0) return [];

  const doubleCount = pickWeightedCount(
    1,
    Math.min(4, picks.length),
    [44, 30, 18, 8]
  );

  const indexes = shuffle(picks.map((_, i) => i));
  const doubleIndexes = new Set(indexes.slice(0, doubleCount));

  const lineup = picks.map<QueueLineupHero>((entry, index) => ({
    hero: entry,
    queuePriority: doubleIndexes.has(index)
      ? "double"
      : Math.random() < 0.4
      ? "priority"
      : "selected",
  }));

  return lineup.sort((a, b) => {
    const rank: Record<QueuePriority, number> = {
      double: 0,
      priority: 1,
      selected: 2,
    };
    return rank[a.queuePriority] - rank[b.queuePriority];
  });
}

function pickWeightedIndex(pool: WeightedHero[]): number {
  const total = pool.reduce((sum, p) => sum + PRIORITY_WEIGHTS[p.priority], 0);
  let roll = Math.random() * total;
  for (let i = 0; i < pool.length; i += 1) {
    roll -= PRIORITY_WEIGHTS[pool[i].priority];
    if (roll <= 0) return i;
  }
  return pool.length - 1;
}

function pickWeightedCount(min: number, max: number, weights: number[]): number {
  const values = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  const scopedWeights = values.map((_, i) => weights[i] ?? weights[weights.length - 1] ?? 1);
  const total = scopedWeights.reduce((sum, weight) => sum + weight, 0);
  let roll = Math.random() * total;
  for (let i = 0; i < values.length; i += 1) {
    roll -= scopedWeights[i];
    if (roll <= 0) return values[i];
  }
  return values[values.length - 1];
}

export function pickOne<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function pickRandomBuildNumber(min = 1, max = 10) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
