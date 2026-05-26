"use client";

import { useEffect, useState } from "react";
import { HEROES } from "@/data/heroes";
import { BUILD_MODES } from "@/data/buildModes";
import { LANES } from "@/data/lanes";
import type { SpinResult } from "@/data/types";

export type QueueSize = 5 | 10 | 20 | "custom" | "all";

export type ThemeId = "midnight" | "gold" | "purple";

export type Settings = {
  minSelected: number;
  avoidLast: boolean;
  queueSize: QueueSize;
  customQueueSize: number;
  buildPool: string[]; // build mode ids
  lanePool: string[]; // lane ids
  theme: ThemeId;
  /** Max for the Public Build # roll (1..N). Default 10. */
  publicBuildMax: 10 | 20;
};

export const DEFAULT_SETTINGS: Settings = {
  minSelected: 5,
  avoidLast: true,
  queueSize: 5,
  customQueueSize: 15,
  buildPool: BUILD_MODES.map((b) => b.id),
  lanePool: LANES.map((l) => l.id),
  theme: "midnight",
  publicBuildMax: 10,
};

export type SelectedMap = Record<string, boolean>;

export const DEFAULT_SELECTED: SelectedMap = Object.fromEntries(
  HEROES.map((h) => [h.id, true])
);

const KEYS = {
  selected: "lockspin:selected",
  settings: "lockspin:settings",
  history: "lockspin:history",
} as const;

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useLocalState<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(fallback);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem(key);
    setValue(safeParse<T>(raw, fallback));
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value, hydrated]);

  return [value, setValue, hydrated] as const;
}

export const STORAGE_KEYS = KEYS;

export function trimHistory(history: SpinResult[], max = 10) {
  return history.slice(0, max);
}
