"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Sparkles, History } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SpinResult } from "@/data/types";

export function RecentResults({
  history,
  onClearAction,
  onViewAllAction,
}: {
  history: SpinResult[];
  onClearAction: () => void;
  onViewAllAction?: () => void;
}) {
  const previewCount = 6;
  const preview = history.slice(0, previewCount);
  const hasMore = history.length > previewCount;
  return (
    <section className="glass rounded-2xl p-5 shadow-panel">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display text-lg text-white">Recent Results</h3>
          <p className="mt-0.5 text-xs text-white/55">
            {history.length === 0
              ? "Saved spins will live here."
              : `Showing ${preview.length} of ${history.length} saved · up to 50 retained.`}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {hasMore && onViewAllAction && (
            <button
              onClick={onViewAllAction}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gold-300/40 bg-gold-300/10 px-2.5 py-1 text-[11px] font-semibold text-gold-100 hover:bg-gold-300/20"
            >
              <History className="h-3 w-3" />
              View all ({history.length})
            </button>
          )}
          {history.length > 0 && (
            <button
              onClick={onClearAction}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-white/70 hover:bg-white/[0.07]"
            >
              <Trash2 className="h-3 w-3" />
              Clear
            </button>
          )}
        </div>
      </div>

      {history.length === 0 ? (
        <div className="mt-5 flex flex-col items-center gap-2 rounded-xl border border-dashed border-white/10 px-4 py-8 text-center">
          <Sparkles className="h-5 w-5 text-white/35" />
          <p className="text-xs text-white/50">
            Saved results will live here.
          </p>
        </div>
      ) : (
        <ul className="mt-4 space-y-2">
          <AnimatePresence initial={false}>
            {preview.map((r) => (
              <motion.li
                key={r.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                className={cn(
                  "flex items-center gap-3 rounded-xl border border-white/8 bg-white/[0.02] p-2.5"
                )}
              >
                <KindDot kind={r.kind} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm text-white/90">
                    {summarize(r)}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-white/40">
                    {timeAgo(r.timestamp)} • {r.kind}
                  </div>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}

function KindDot({ kind }: { kind: SpinResult["kind"] }) {
  const map = {
    hero: "bg-gold-400",
    challenge: "bg-gradient-to-br from-gold-400 to-plum-500",
    build: "bg-violet-400",
    lane: "bg-cyan-400",
  } as const;
  return (
    <span
      className={cn(
        "block h-2.5 w-2.5 rounded-full ring-2 ring-white/10",
        map[kind]
      )}
    />
  );
}

function summarize(r: SpinResult) {
  if (r.kind === "challenge" && r.buildMode && r.lane) {
    const lineup = r.lineup?.length
      ? r.lineup
      : r.hero
      ? [{ hero: r.hero, queuePriority: "double" as const }]
      : [];
    const doubleNames = lineup
      .filter((pick) => pick.queuePriority === "double")
      .map((pick) => pick.hero.name)
      .join(", ");
    return `${lineup.length || "Queue"} heroes • 2x: ${doubleNames || "—"} • ${r.buildMode.name} • ${r.lane.name} • #${r.publicBuildNumber}`;
  }
  if (r.kind === "hero" && r.hero) {
    const lineup = r.lineup ?? [];
    if (lineup.length > 1) {
      const main = lineup.find((p) => p.queuePriority === "double") ?? lineup[0];
      const alts = lineup
        .filter((p) => p !== main)
        .map((p) => p.hero.name)
        .join(", ");
      return `${main.hero.name} (2x) • Backups: ${alts}`;
    }
    return `Hero: ${r.hero.name}`;
  }
  if (r.kind === "build" && r.buildMode) return `Build: ${r.buildMode.name}`;
  if (r.kind === "lane" && r.lane) return `Lane: ${r.lane.name}`;
  return "—";
}

function timeAgo(ts: number) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}
