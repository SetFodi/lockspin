"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Sparkles, Wand2, Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { buildDailyChallenge, todayKey } from "@/lib/daily";
import type { SpinResult } from "@/data/types";
import { HeroPortrait } from "./HeroPortrait";
import { formatResultText } from "./ResultCard";

export function DailyChallengePanel({
  onLoadAction,
}: {
  onLoadAction: (result: SpinResult) => void;
}) {
  const dateKey = todayKey();
  const daily = useMemo(() => buildDailyChallenge(dateKey), [dateKey]);
  const [copied, setCopied] = useState(false);

  const main =
    daily.lineup?.find((p) => p.queuePriority === "double") ??
    daily.lineup?.[0];

  const copyText = () => {
    const text = formatResultText(daily);
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const prettyDate = new Date(dateKey).toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
      className="glass-strong relative overflow-hidden rounded-2xl p-5 shadow-panel"
    >
      <div className="pointer-events-none absolute -top-16 -right-20 h-44 w-44 rounded-full bg-gold-400/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-20 h-44 w-44 rounded-full bg-plum-500/12 blur-3xl" />

      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gold-300/40 bg-gold-300/10 text-gold-200">
            <Calendar className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-lg text-white">
                Daily Challenge
              </h3>
              <span className="rounded-full border border-gold-300/40 bg-gold-300/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-gold-100">
                Today
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-white/55">{prettyDate} · same roll for everyone</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={copyText}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white/85 transition-colors hover:bg-white/[0.08]"
          >
            {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            {copied ? "Copied" : "Copy"}
          </button>
          <button
            onClick={() => onLoadAction(daily)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gold-400/40 bg-gold-400/15 px-3 py-1.5 text-xs font-semibold text-gold-100 transition-colors hover:bg-gold-400/25"
          >
            <Wand2 className="h-3 w-3" />
            Load
          </button>
        </div>
      </div>

      {/* Compact preview */}
      <div className="relative mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[1fr,auto] sm:items-center">
        {main && (
          <div className="flex items-center gap-3">
            <HeroPortrait hero={main.hero} size="md" />
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-[0.28em] text-gold-200">
                <span aria-hidden="true">★★</span> Main pick
              </div>
              <div className="font-display text-xl text-white">{main.hero.name}</div>
              <div className="mt-0.5 line-clamp-1 text-[11px] text-white/55">
                + {((daily.lineup?.length ?? 1) - 1)} backups
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2 text-[10px] uppercase tracking-[0.22em] text-white/70">
          <Chip
            label={daily.buildMode?.name ?? ""}
            sub="Build"
            accent="from-violet-500 to-fuchsia-700"
          />
          <Chip
            label={daily.lane?.name ?? ""}
            sub="Lane"
            accent="from-amber-500 to-rose-700"
          />
          <Chip
            label={`#${daily.publicBuildNumber ?? "?"}`}
            sub="Build"
            accent="from-gold-400 to-gold-700"
          />
        </div>
      </div>

      {/* Lineup row */}
      {daily.lineup && (
        <div className="relative mt-4 flex flex-wrap gap-1.5 border-t border-white/5 pt-3">
          <div className="mr-2 mt-2 flex items-center gap-1 text-[9px] uppercase tracking-[0.28em] text-white/40">
            <Sparkles className="h-3 w-3" /> Lineup
          </div>
          {daily.lineup.map((p, i) => (
            <div
              key={`${p.hero.id}-${i}`}
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-2 py-1 text-[11px] text-white/85",
                p.queuePriority === "double"
                  ? "border-gold-300/55 bg-gold-300/12"
                  : p.queuePriority === "priority"
                  ? "border-amber-300/35 bg-amber-300/10"
                  : "border-white/10 bg-white/[0.03]"
              )}
              title={p.hero.name}
            >
              <span aria-hidden="true">
                {p.queuePriority === "double" ? "★★" : p.queuePriority === "priority" ? "★" : "·"}
              </span>
              {p.hero.name}
            </div>
          ))}
        </div>
      )}
    </motion.section>
  );
}

function Chip({
  label,
  sub,
  accent,
}: {
  label: string;
  sub: string;
  accent: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-white/10 bg-white/[0.025] px-3 py-1.5">
      <div
        className={cn(
          "absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r opacity-80",
          accent
        )}
      />
      <div className="text-[8px] uppercase tracking-[0.3em] text-white/45">{sub}</div>
      <div className="mt-0.5 font-display text-sm text-white">{label}</div>
    </div>
  );
}
