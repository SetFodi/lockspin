"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CheckCheck, Search, ShieldX, Sparkles, Dice5 } from "lucide-react";
import { cn } from "@/lib/utils";
import { HEROES } from "@/data/heroes";
import { ARCHETYPES } from "@/data/types";
import type { QueueSize, SelectedMap } from "@/lib/storage";
import { HeroPortrait } from "./HeroPortrait";
import { shuffle } from "@/lib/random";

export function HeroGrid({
  selected,
  onChangeAction,
  minSelected,
  queueSize,
  customQueueSize,
}: {
  selected: SelectedMap;
  onChangeAction: (next: SelectedMap) => void;
  minSelected: number;
  queueSize: QueueSize;
  customQueueSize: number;
}) {
  const [query, setQuery] = useState("");
  const [archetype, setArchetype] = useState<string | "all">("all");
  const targetRandomCount =
    queueSize === "all"
      ? HEROES.length
      : queueSize === "custom"
      ? Math.min(customQueueSize, HEROES.length)
      : queueSize;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HEROES.filter((h) => {
      if (q && !h.name.toLowerCase().includes(q)) return false;
      if (archetype !== "all" && !h.archetypes.includes(archetype as never))
        return false;
      return true;
    });
  }, [query, archetype]);

  const isEnabled = (heroId: string) => selected[heroId] !== false;
  const selectedCount = HEROES.filter((hero) => isEnabled(hero.id)).length;

  const setAll = () => {
    const next: SelectedMap = {};
    HEROES.forEach((h) => (next[h.id] = true));
    onChangeAction(next);
  };
  const clearAll = () => {
    const next: SelectedMap = {};
    HEROES.forEach((h) => (next[h.id] = false));
    onChangeAction(next);
  };
  const randomQueue = () => {
    const picks = new Set(
      shuffle(HEROES)
        .slice(0, targetRandomCount)
        .map((hero) => hero.id)
    );
    const next: SelectedMap = {};
    HEROES.forEach((h) => (next[h.id] = picks.has(h.id)));
    onChangeAction(next);
  };

  const toggleHero = (heroId: string) => {
    const copy: SelectedMap = {};
    HEROES.forEach((hero) => (copy[hero.id] = isEnabled(hero.id)));
    copy[heroId] = !isEnabled(heroId);
    onChangeAction(copy);
  };

  return (
    <section className="glass rounded-2xl p-5 shadow-panel">
      {/* header row */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="font-display text-xl text-white">Hero Pool</h2>
          <p className="mt-1 text-xs text-white/55">
            All heroes are enabled by default. Click a hero to disable it from
            the wheel. Min{" "}
            <span className="text-gold-300">{minSelected}</span> to spin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2">
            <ActionButton onClick={setAll} icon={CheckCheck} label="Enable All" />
            <ActionButton onClick={clearAll} icon={ShieldX} label="Disable All" />
            <ActionButton
              onClick={randomQueue}
              icon={Dice5}
              label={
                targetRandomCount === HEROES.length
                  ? "Random All"
                  : `Random ${targetRandomCount}`
              }
              accent
            />
          </div>
        </div>
      </div>

      {/* search + filter */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search heroes…"
            className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-white/40 focus:border-gold-400/40 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <FilterChip
            active={archetype === "all"}
            onClick={() => setArchetype("all")}
            label="All"
          />
          {ARCHETYPES.map((a) => (
            <FilterChip
              key={a}
              active={archetype === a}
              onClick={() => setArchetype(a)}
              label={a}
            />
          ))}
        </div>
      </div>

      {/* counts */}
      <div className="mt-4 flex items-center justify-between text-xs text-white/55">
        <span>
          {selectedCount} enabled{" "}
          {selectedCount < minSelected && (
            <span className="text-rose-300/80">
              • enable {minSelected - selectedCount} more
            </span>
          )}
        </span>
        <span className="hidden sm:block">
          <kbd className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-white/60">
            Click
          </kbd>{" "}
          to enable / disable heroes
        </span>
      </div>

      {/* grid */}
      <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10">
        {filtered.map((hero) => {
          const enabled = isEnabled(hero.id);
          return (
            <motion.button
              key={hero.id}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => toggleHero(hero.id)}
              className={cn(
                "group relative flex flex-col items-center gap-1.5 rounded-2xl p-2 transition-all",
                "border",
                enabled
                  ? "border-gold-400/40 bg-white/[0.04]"
                  : "border-white/5 bg-black/35 opacity-45 hover:opacity-70"
              )}
              aria-pressed={enabled}
              aria-label={`${hero.name}${enabled ? ", enabled" : ", disabled"}`}
            >
              <div className="relative">
                <HeroPortrait
                  hero={hero}
                  size="md"
                  className={cn(!enabled && "grayscale")}
                />
                {!enabled && (
                  <div className="absolute inset-0 rounded-2xl bg-black/65" />
                )}
              </div>
              <span
                className={cn(
                  "line-clamp-1 text-center text-[11px] font-medium",
                  enabled ? "text-white/85" : "text-white/45"
                )}
              >
                {hero.name}
              </span>
            </motion.button>
          );
        })}
        {filtered.length === 0 && (
          <div className="col-span-full flex flex-col items-center gap-2 py-12 text-center">
            <Sparkles className="h-6 w-6 text-white/40" />
            <p className="text-sm text-white/55">
              No heroes match your filters.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

function ActionButton({
  onClick,
  icon: Icon,
  label,
  accent,
}: {
  onClick: () => void;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  accent?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors",
        accent
          ? "border-gold-400/40 bg-gold-400/10 text-gold-100 hover:bg-gold-400/20"
          : "border-white/10 bg-white/[0.03] text-white/80 hover:bg-white/[0.07]"
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}

function FilterChip({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full border px-2.5 py-1 text-[11px] transition-colors",
        active
          ? "border-gold-400/40 bg-gold-400/15 text-gold-100"
          : "border-white/10 bg-white/[0.02] text-white/60 hover:bg-white/[0.06] hover:text-white/85"
      )}
    >
      {label}
    </button>
  );
}
