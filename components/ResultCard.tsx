"use client";

import { motion } from "framer-motion";
import { Copy, RotateCcw, Save, Check } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  PRIORITY_LABEL,
  QUEUE_PRIORITY_LABEL,
  type QueueLineupHero,
  type QueuePriority,
  type SpinResult,
} from "@/data/types";
import { HeroPortrait } from "./HeroPortrait";

export function ResultCard({
  result,
  onSpinAgain,
  onSave,
  saved,
  variant = "hero",
}: {
  result: SpinResult | null;
  onSpinAgain: () => void;
  onSave: () => void;
  saved?: boolean;
  variant?: "hero" | "challenge";
}) {
  const [copied, setCopied] = useState(false);

  const copyText = () => {
    const text = formatResultText(result);
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  if (!result) {
    return (
      <div className="glass flex h-full flex-col items-center justify-center gap-3 rounded-2xl p-8 text-center shadow-panel">
        <div className="h-12 w-12 rounded-full border border-dashed border-white/15" />
        <div>
          <p className="font-display text-lg text-white/85">
            Your result will appear here
          </p>
          <p className="mt-1 text-xs text-white/45">
            Hit Spin to draw your fate.
          </p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      key={result.id}
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}
      className={cn(
        "glass-strong relative overflow-hidden rounded-2xl p-6 shadow-panel",
        variant === "challenge" && "ring-1 ring-gold-400/25"
      )}
    >
      {/* corner glow */}
      <div className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-gold-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-20 h-56 w-56 rounded-full bg-plum-600/20 blur-3xl" />

      <div className="relative">
        {variant === "challenge" && (
          <div className="mb-3 flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-gold-300">
            <span className="h-px w-6 bg-gold-400/60" />
            Full Challenge
            <span className="h-px flex-1 bg-gold-400/20" />
          </div>
        )}

        {variant === "hero" && result.hero && (
          <HeroResultBody result={result} />
        )}
        {variant === "challenge" && result.hero && (
          <ChallengeResultBody result={result} />
        )}

        {/* actions */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <button
            onClick={onSpinAgain}
            className="inline-flex items-center gap-2 rounded-xl border border-gold-400/40 bg-gold-400/15 px-4 py-2 text-sm font-medium text-gold-100 transition-colors hover:bg-gold-400/25"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Spin Again
          </button>
          <button
            onClick={copyText}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white/85 transition-colors hover:bg-white/[0.08]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" /> Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                {variant === "challenge" ? "Copy Challenge" : "Copy Result"}
              </>
            )}
          </button>
          <button
            onClick={onSave}
            disabled={saved}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm transition-colors",
              saved
                ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
                : "border-white/10 bg-white/[0.04] text-white/85 hover:bg-white/[0.08]"
            )}
          >
            {saved ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
            {saved ? "Saved" : "Save Result"}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function HeroResultBody({ result }: { result: SpinResult }) {
  if (!result.hero) return null;
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:gap-5">
      <HeroPortrait hero={result.hero} size="lg" />
      <div className="flex-1 text-center sm:text-left">
        <div className="text-[10px] uppercase tracking-[0.32em] text-white/45">
          Play
        </div>
        <h3 className="font-display text-3xl text-white">{result.hero.name}</h3>

        {result.priority && (
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-gold-400/40 bg-gold-400/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold-200">
            {PRIORITY_LABEL[result.priority]} priority
          </div>
        )}

        <div className="mt-3 flex flex-wrap justify-center gap-1.5 sm:justify-start">
          {result.hero.archetypes.map((a) => (
            <span
              key={a}
              className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-white/75"
            >
              {a}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function ChallengeResultBody({ result }: { result: SpinResult }) {
  const lineup =
    result.lineup ??
    (result.hero
      ? ([{ hero: result.hero, queuePriority: "double" }] as QueueLineupHero[])
      : []);
  const doubleCount = lineup.filter((pick) => pick.queuePriority === "double").length;

  if (lineup.length === 0 || !result.buildMode || !result.lane || !result.publicBuildNumber)
    return null;
  return (
    <div className="space-y-5">
      {/* Queue header */}
      <div>
        <div className="text-[10px] uppercase tracking-[0.32em] text-white/45">
          Queue Setup
        </div>
        <h3 className="font-display text-3xl text-white">
          Select these {lineup.length} heroes
        </h3>
        <p className="mt-1.5 text-xs text-white/55">
          {doubleCount} hero{doubleCount === 1 ? "" : "es"} marked as 2x
          priority. The rest are generated as 1x priority or regular picks.
        </p>
      </div>

      {/* Hero lineup */}
      <div className="max-h-[430px] overflow-y-auto pr-1">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4">
        {lineup.map((pick, index) => (
          <QueueHeroCard key={`${pick.hero.id}-${index}`} pick={pick} />
        ))}
        </div>
      </div>

      {/* Queue rule callout */}
      <div className="rounded-xl border border-gold-400/20 bg-gold-400/[0.06] px-3.5 py-3">
        <div className="text-[10px] uppercase tracking-[0.28em] text-gold-200">
          Deadlock Queue Rule
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-white/60">
          Full Challenge always generates at least one
          2x priority hero and no more than four 2x priority heroes.
        </p>
      </div>

      {/* Grid of three pillars */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <StatTile
          label="Build Mode"
          value={result.buildMode.name}
          sub={result.buildMode.blurb}
          accent={result.buildMode.accent}
        />
        <StatTile
          label="Lane"
          value={result.lane.name}
          sub={result.lane.blurb}
          accent={result.lane.accent}
        />
        <StatTile
          label="Public Build"
          value={`#${result.publicBuildNumber}`}
          sub="Use this index for whichever queued hero you get."
          accent="from-gold-500 to-amber-700"
        />
      </div>
    </div>
  );
}

function QueueHeroCard({ pick }: { pick: QueueLineupHero }) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border bg-white/[0.025] p-2.5 transition-colors",
        pick.queuePriority === "double"
          ? "border-gold-300/70 shadow-[0_0_30px_-16px_rgba(220,174,58,0.9)]"
          : pick.queuePriority === "priority"
          ? "border-amber-400/45 shadow-[0_0_26px_-18px_rgba(245,158,11,0.65)]"
          : "border-white/10"
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r",
          pick.queuePriority === "double"
            ? "from-gold-300 to-plum-400"
            : pick.queuePriority === "priority"
            ? "from-amber-300 to-gold-500"
            : "from-white/20 to-white/5"
        )}
      />
      <div className="flex flex-col items-center gap-2 text-center">
        <HeroPortrait hero={pick.hero} size="sm" />
        <div className="min-w-0">
          <h4 className="line-clamp-1 font-display text-base leading-tight text-white">
            {pick.hero.name}
          </h4>
          <div className="mt-1 flex justify-center">
            <QueuePriorityBadge priority={pick.queuePriority} />
          </div>
        </div>
      </div>
    </div>
  );
}

function QueuePriorityBadge({ priority }: { priority: QueuePriority }) {
  const styles: Record<QueuePriority, string> = {
    selected: "border-white/12 bg-white/[0.04] text-white/65",
    priority: "border-amber-300/35 bg-amber-300/12 text-amber-100",
    double:
      "border-gold-300/50 bg-gradient-to-br from-gold-300/90 to-plum-500/80 text-noir-950",
  };

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
        styles[priority]
      )}
    >
      {QUEUE_PRIORITY_LABEL[priority]}
    </span>
  );
}

function StatTile({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  accent: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-white/8 bg-white/[0.025] p-3.5">
      <div
        className={cn(
          "absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r opacity-80",
          accent
        )}
      />
      <div className="text-[9px] uppercase tracking-[0.28em] text-white/45">
        {label}
      </div>
      <div className="mt-1 font-display text-xl text-white">{value}</div>
      <p className="mt-1.5 text-[11px] leading-snug text-white/55">{sub}</p>
    </div>
  );
}

export function formatResultText(result: SpinResult | null): string {
  if (!result) return "";
  if (result.kind === "challenge" && result.hero && result.buildMode && result.lane) {
    const lineup =
      result.lineup ??
      ([{ hero: result.hero, queuePriority: "double" }] as QueueLineupHero[]);
    return [
      "Deadlock Challenge",
      "Queue Heroes:",
      ...lineup.map(
        (pick, index) =>
          `${index + 1}. ${pick.hero.name} - ${QUEUE_PRIORITY_LABEL[pick.queuePriority]}`
      ),
      `Build Mode: ${result.buildMode.name}`,
      `Lane: ${result.lane.name}`,
      `Public Build: #${result.publicBuildNumber}`,
    ].join("\n");
  }
  if (result.kind === "hero" && result.hero) {
    return `Deadlock pick: ${result.hero.name}${result.priority ? ` (${PRIORITY_LABEL[result.priority]} priority)` : ""}`;
  }
  if (result.kind === "build" && result.buildMode) {
    return `Build mode: ${result.buildMode.name}`;
  }
  if (result.kind === "lane" && result.lane) {
    return `Lane: ${result.lane.name}`;
  }
  return "";
}
