import type { Hero, QueueLineupHero, QueuePriority } from "@/data/types";

/* ────────────────────────── seeded RNG ────────────────────────── */

/** Tiny mulberry32 PRNG so daily/shared spins are deterministic. */
function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return function () {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function stringToSeed(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export type Rand = () => number;

/** Default to Math.random unless given a seed. */
export function rngFromSeed(seed?: string | null): Rand {
  if (!seed) return Math.random;
  return mulberry32(stringToSeed(seed));
}

/* ────────────────────────── primitives ────────────────────────── */

export function pickOne<T>(arr: T[], rand: Rand = Math.random): T {
  return arr[Math.floor(rand() * arr.length)];
}

export function shuffle<T>(arr: T[], rand: Rand = Math.random): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pickRandomBuildNumber(min = 1, max = 10, rand: Rand = Math.random) {
  return Math.floor(rand() * (max - min + 1)) + min;
}

function pickWeightedCount(
  min: number,
  max: number,
  weights: number[],
  rand: Rand = Math.random
): number {
  const values = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  const scoped = values.map(
    (_, i) => weights[i] ?? weights[weights.length - 1] ?? 1
  );
  const total = scoped.reduce((sum, w) => sum + w, 0);
  let roll = rand() * total;
  for (let i = 0; i < values.length; i += 1) {
    roll -= scoped[i];
    if (roll <= 0) return values[i];
  }
  return values[values.length - 1];
}

/* ────────────────────────── hero picking ────────────────────────── */

export function pickHeroes(
  pool: Hero[],
  count: number,
  opts: { avoidId?: string; exclude?: Set<string>; rand?: Rand } = {}
): Hero[] {
  const rand = opts.rand ?? Math.random;
  if (pool.length === 0 || count <= 0) return [];

  let candidates = opts.exclude
    ? pool.filter((h) => !opts.exclude!.has(h.id))
    : [...pool];

  if (opts.avoidId && candidates.length > count) {
    const filtered = candidates.filter((hero) => hero.id !== opts.avoidId);
    if (filtered.length >= count) candidates = filtered;
  }

  return shuffle(candidates, rand).slice(0, Math.min(count, candidates.length));
}

export function pickQueueLineup(
  pool: Hero[],
  opts: {
    count?: number;
    avoidId?: string;
    rand?: Rand;
    /** Fixed picks already in the lineup that should be preserved. */
    locked?: QueueLineupHero[];
  } = {}
): QueueLineupHero[] {
  const rand = opts.rand ?? Math.random;
  const count = opts.count ?? 5;
  const locked = opts.locked ?? [];

  const lockedIds = new Set(locked.map((l) => l.hero.id));
  const remainingCount = Math.max(0, count - locked.length);

  const fresh = pickHeroes(pool, remainingCount, {
    avoidId: opts.avoidId,
    exclude: lockedIds,
    rand,
  });

  if (locked.length === 0 && fresh.length === 0) return [];

  // Decide how many "double"s exist among the *fresh* picks. Locked picks
  // keep whatever queuePriority they already have.
  const lockedDoubleCount = locked.filter(
    (p) => p.queuePriority === "double"
  ).length;
  const totalTarget = locked.length + fresh.length;
  // 1–4 "double" picks total. Subtract however many locked already are.
  const targetDouble = pickWeightedCount(
    1,
    Math.min(4, totalTarget),
    [44, 30, 18, 8],
    rand
  );
  const freshDoubleCount = Math.max(0, targetDouble - lockedDoubleCount);

  const indexes = shuffle(
    fresh.map((_, i) => i),
    rand
  );
  const doubleIndexes = new Set(indexes.slice(0, freshDoubleCount));

  const freshLineup: QueueLineupHero[] = fresh.map((hero, index) => ({
    hero,
    queuePriority: doubleIndexes.has(index)
      ? "double"
      : rand() < 0.4
      ? "priority"
      : "selected",
  }));

  return sortLineupByPriority([...locked, ...freshLineup]);
}

/**
 * Hero Wheel lineup: always 1 "main" hero (2x priority) + N alternatives at
 * 1x priority. Used by the Hero Wheel mode where the user just wants a
 * featured pick plus a few backups.
 */
export function pickHeroWheelLineup(
  pool: Hero[],
  opts: {
    altCount?: number;
    avoidId?: string;
    rand?: Rand;
    /** Slots to preserve, each at its existing priority. */
    locked?: QueueLineupHero[];
  } = {}
): QueueLineupHero[] {
  const rand = opts.rand ?? Math.random;
  const altCount = opts.altCount ?? 3;
  const totalCount = 1 + altCount;
  const locked = opts.locked ?? [];

  const lockedIds = new Set(locked.map((l) => l.hero.id));
  const remainingCount = Math.max(0, totalCount - locked.length);

  const fresh = pickHeroes(pool, remainingCount, {
    avoidId: opts.avoidId,
    exclude: lockedIds,
    rand,
  });

  const hasLockedMain = locked.some((p) => p.queuePriority === "double");

  // Compose: ensure exactly one "double" main + rest "priority"
  const combined: QueueLineupHero[] = [...locked];
  for (const hero of fresh) {
    const isMain = !hasLockedMain && !combined.some((p) => p.queuePriority === "double");
    combined.push({
      hero,
      queuePriority: isMain ? "double" : "priority",
    });
  }

  return sortLineupByPriority(combined);
}

function sortLineupByPriority(lineup: QueueLineupHero[]): QueueLineupHero[] {
  const rank: Record<QueuePriority, number> = {
    double: 0,
    priority: 1,
    selected: 2,
  };
  return [...lineup].sort(
    (a, b) => rank[a.queuePriority] - rank[b.queuePriority]
  );
}
