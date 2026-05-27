"use client";

import { useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, TrendingUp, History, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SpinResult } from "@/data/types";
import { HeroPortrait } from "./HeroPortrait";

export function HistoryModal({
  open,
  history,
  onCloseAction,
  onClearAction,
}: {
  open: boolean;
  history: SpinResult[];
  onCloseAction: () => void;
  onClearAction: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseAction();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onCloseAction]);

  const stats = useMemo(() => computeStats(history), [history]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="history-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[110] flex items-end justify-center bg-black/70 backdrop-blur-md sm:items-center"
          onClick={onCloseAction}
        >
          <motion.div
            initial={{ y: 30, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 18, opacity: 0, scale: 0.99 }}
            transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
            className="glass-strong relative flex max-h-[90vh] w-[calc(100%-1rem)] max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/10 shadow-panel my-2 sm:my-0"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-white/8 bg-noir-950/60 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-gold-300/40 bg-gold-300/10 text-gold-200">
                  <History className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-lg text-white">Saved Spins</h2>
                  <p className="text-[11px] text-white/55">
                    {history.length} saved · most recent first
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {history.length > 0 && (
                  <button
                    onClick={onClearAction}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300/30 bg-rose-500/[0.08] px-2.5 py-1.5 text-[11px] text-rose-100 hover:bg-rose-500/[0.15]"
                  >
                    <Trash2 className="h-3 w-3" /> Clear all
                  </button>
                )}
                <button
                  onClick={onCloseAction}
                  aria-label="Close"
                  className="rounded-lg border border-white/10 bg-white/[0.04] p-2 text-white/75 hover:bg-white/[0.08] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Stats strip */}
            <div className="grid grid-cols-2 gap-2 border-b border-white/8 bg-noir-900/40 p-4 sm:grid-cols-4">
              <StatPill label="Total spins" value={String(stats.total)} icon={<TrendingUp className="h-3 w-3" />} />
              <StatPill
                label="Top hero"
                value={stats.topHero?.name ?? "—"}
                sub={stats.topHero ? `${stats.topHero.count}×` : undefined}
              />
              <StatPill
                label="Top lane"
                value={stats.topLane?.name ?? "—"}
                sub={stats.topLane ? `${stats.topLane.count}×` : undefined}
              />
              <StatPill
                label="Top build"
                value={stats.topBuild?.name ?? "—"}
                sub={stats.topBuild ? `${stats.topBuild.count}×` : undefined}
              />
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-4">
              {history.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                  <div className="h-12 w-12 rounded-full border border-dashed border-white/15" />
                  <p className="font-display text-base text-white/75">
                    No saved spins yet
                  </p>
                  <p className="text-xs text-white/45">
                    Hit Save on any result to start a history.
                  </p>
                </div>
              ) : (
                <ul className="space-y-2">
                  {history.map((r) => (
                    <HistoryRow key={r.id} result={r} />
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function HistoryRow({ result }: { result: SpinResult }) {
  const main =
    result.lineup?.find((p) => p.queuePriority === "double") ??
    (result.hero ? { hero: result.hero, queuePriority: "double" as const } : null);

  return (
    <li className="flex items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.02] p-3">
      {main && <HeroPortrait hero={main.hero} size="sm" />}
      <div className="min-w-0 flex-1">
        <div className="line-clamp-1 font-display text-base text-white">
          {main?.hero.name ?? "Spin"}
          {result.lineup && result.lineup.length > 1 && (
            <span className="ml-1.5 text-[10px] uppercase tracking-[0.22em] text-white/40">
              + {result.lineup.length - 1} more
            </span>
          )}
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-white/55">
          {result.kind === "challenge" && result.buildMode && (
            <>
              <span>{result.buildMode.name}</span>
              <span className="text-white/25">·</span>
              <span>{result.lane?.name ?? "—"}</span>
              <span className="text-white/25">·</span>
              <span>#{result.publicBuildNumber}</span>
            </>
          )}
          {result.kind === "hero" && result.lineup && (
            <span>{result.lineup.length}-hero queue lineup</span>
          )}
          {result.kind === "build" && result.buildMode && (
            <span>Build · {result.buildMode.name}</span>
          )}
          {result.kind === "lane" && result.lane && (
            <span>Lane · {result.lane.name}</span>
          )}
          <span className="text-white/25">·</span>
          <span>{niceDate(result.timestamp)}</span>
        </div>
      </div>
      <span
        className={cn(
          "rounded-full border px-2 py-0.5 text-[9px] uppercase tracking-wider",
          result.kind === "challenge"
            ? "border-gold-300/35 bg-gold-300/12 text-gold-100"
            : result.kind === "hero"
            ? "border-violet-300/35 bg-violet-400/10 text-violet-100"
            : "border-white/15 bg-white/[0.04] text-white/65"
        )}
      >
        {result.kind}
      </span>
    </li>
  );
}

function StatPill({
  label,
  value,
  sub,
  icon,
}: {
  label: string;
  value: string;
  sub?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
      <div className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.28em] text-white/45">
        {icon}
        {label}
      </div>
      <div className="mt-1 line-clamp-1 font-display text-base text-white">
        {value}
      </div>
      {sub && (
        <div className="text-[10px] uppercase tracking-wider text-gold-200/85">{sub}</div>
      )}
    </div>
  );
}

function niceDate(ts: number) {
  const d = new Date(ts);
  const today = new Date();
  const sameDay =
    d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate();
  if (sameDay)
    return d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

type StatItem = { name: string; count: number };

function computeStats(history: SpinResult[]) {
  const heroCount = new Map<string, StatItem>();
  const laneCount = new Map<string, StatItem>();
  const buildCount = new Map<string, StatItem>();

  for (const r of history) {
    // every hero in the lineup counts (so challenge spins are weighted)
    const heroes = r.lineup?.map((p) => p.hero) ?? (r.hero ? [r.hero] : []);
    for (const h of heroes) {
      const cur = heroCount.get(h.id);
      if (cur) cur.count += 1;
      else heroCount.set(h.id, { name: h.name, count: 1 });
    }
    if (r.lane) {
      const cur = laneCount.get(r.lane.id);
      if (cur) cur.count += 1;
      else laneCount.set(r.lane.id, { name: r.lane.name, count: 1 });
    }
    if (r.buildMode) {
      const cur = buildCount.get(r.buildMode.id);
      if (cur) cur.count += 1;
      else buildCount.set(r.buildMode.id, { name: r.buildMode.name, count: 1 });
    }
  }

  const top = (m: Map<string, StatItem>) =>
    Array.from(m.values()).sort((a, b) => b.count - a.count)[0] ?? null;

  return {
    total: history.length,
    topHero: top(heroCount),
    topLane: top(laneCount),
    topBuild: top(buildCount),
  };
}
