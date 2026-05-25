"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Disc3, Swords, Crosshair, Minus, Plus } from "lucide-react";

import { Logo } from "@/components/Logo";
import { ModeTabs, type Mode } from "@/components/ModeTabs";
import { HeroWheel } from "@/components/HeroWheel";
import { HeroGrid } from "@/components/HeroGrid";
import { ResultCard, formatResultText } from "@/components/ResultCard";
import { Reel } from "@/components/Reel";
import { SpinButton } from "@/components/SpinButton";
import { SettingsPanel } from "@/components/SettingsPanel";
import { RecentResults } from "@/components/RecentResults";

import { HEROES } from "@/data/heroes";
import { BUILD_MODES } from "@/data/buildModes";
import { LANES } from "@/data/lanes";
import { type SpinResult } from "@/data/types";

import {
  pickQueueLineup,
  pickHeroes,
  pickOne,
  pickRandomBuildNumber,
} from "@/lib/random";
import {
  DEFAULT_SELECTED,
  DEFAULT_SETTINGS,
  STORAGE_KEYS,
  useLocalState,
  type QueueSize,
  type SelectedMap,
  type Settings,
} from "@/lib/storage";
import { cn, uid } from "@/lib/utils";

const SPIN_DURATION_MS = 2700;
const MIN_QUEUE_SIZE = 5;

function normalizeQueueSize(value: unknown): QueueSize {
  if (value === 5 || value === 10 || value === 20 || value === "all") {
    return value;
  }
  if (value === "custom" || typeof value === "number") {
    return "custom";
  }
  return 5;
}

function clampQueueCount(value: unknown) {
  const numeric = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(numeric)) return MIN_QUEUE_SIZE;
  return Math.min(HEROES.length, Math.max(MIN_QUEUE_SIZE, Math.round(numeric)));
}

export default function HomePage() {
  const [mode, setMode] = useState<Mode>("challenge");
  const [booting, setBooting] = useState(true);
  const [selected, setSelected, hydrated] = useLocalState<SelectedMap>(
    STORAGE_KEYS.selected,
    DEFAULT_SELECTED
  );
  const [settings, setSettings] = useLocalState<Settings>(
    STORAGE_KEYS.settings,
    DEFAULT_SETTINGS
  );
  const [history, setHistory] = useLocalState<SpinResult[]>(
    STORAGE_KEYS.history,
    []
  );

  // theme application
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", settings.theme);
  }, [settings.theme]);

  useEffect(() => {
    let mounted = true;
    let finished = false;
    let revealTimer: number | undefined;
    let fallbackTimer: number | undefined;
    const finish = () => {
      if (finished) return;
      finished = true;
      revealTimer = window.setTimeout(() => {
        if (mounted) setBooting(false);
      }, 950);
    };

    if ("fonts" in document) {
      document.fonts.ready.then(finish).catch(finish);
    } else {
      finish();
    }
    fallbackTimer = window.setTimeout(finish, 1800);

    return () => {
      mounted = false;
      if (revealTimer) window.clearTimeout(revealTimer);
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
    };
  }, []);

  // current spin state
  const [spinning, setSpinning] = useState(false);
  const [currentResult, setCurrentResult] = useState<SpinResult | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);
  const lastHeroIdRef = useRef<string | null>(null);

  const heroPool = useMemo(
    () => HEROES.filter((hero) => selected[hero.id] !== false),
    [selected]
  );

  const minSelected = Math.max(MIN_QUEUE_SIZE, settings.minSelected);
  const queueSize = normalizeQueueSize(settings.queueSize);
  const customQueueSize = clampQueueCount(
    settings.queueSize === "custom" || typeof settings.queueSize === "number"
      ? settings.customQueueSize ?? settings.queueSize
      : settings.customQueueSize
  );
  const requestedQueueCount =
    queueSize === "all"
      ? heroPool.length
      : queueSize === "custom"
      ? customQueueSize
      : queueSize;
  const minimumChallengeHeroes =
    queueSize === "all" ? minSelected : requestedQueueCount;
  const buildPool = useMemo(
    () => BUILD_MODES.filter((b) => settings.buildPool.includes(b.id)),
    [settings.buildPool]
  );
  const lanePool = useMemo(
    () => LANES.filter((l) => settings.lanePool.includes(l.id)),
    [settings.lanePool]
  );

  const canSpinHero = heroPool.length > 0;
  const canSpinChallenge =
    heroPool.length >= minimumChallengeHeroes &&
    buildPool.length > 0 &&
    lanePool.length > 0;

  // generic spinner that schedules a finalize after duration
  const runSpin = (build: () => SpinResult) => {
    if (spinning) return;
    const finalResult = build();
    setCurrentResult(finalResult);
    setSpinning(true);
    setSavedFlash(false);
    window.setTimeout(() => {
      setSpinning(false);
      if (finalResult.hero) lastHeroIdRef.current = finalResult.hero.id;
    }, SPIN_DURATION_MS);
  };

  const spinHero = () => {
    if (!canSpinHero) return;
    runSpin(() => {
      const hero = pickHeroes(heroPool, 1, {
        avoidId: settings.avoidLast ? lastHeroIdRef.current ?? undefined : undefined,
      })[0];
      return {
        id: uid(),
        timestamp: Date.now(),
        kind: "hero",
        hero,
      };
    });
  };

  const spinChallenge = () => {
    if (!canSpinChallenge) return;
    runSpin(() => {
      const lineup = pickQueueLineup(heroPool, {
        count: requestedQueueCount,
        avoidId: settings.avoidLast ? lastHeroIdRef.current ?? undefined : undefined,
      });
      const anchorHero =
        lineup.find((pick) => pick.queuePriority === "double")?.hero ??
        lineup[0]?.hero;
      const buildMode = pickOne(buildPool);
      const lane = pickOne(lanePool);
      return {
        id: uid(),
        timestamp: Date.now(),
        kind: "challenge",
        hero: anchorHero,
        lineup,
        buildMode,
        lane,
        publicBuildNumber: pickRandomBuildNumber(1, 10),
      };
    });
  };

  const spinBuild = () => {
    if (buildPool.length === 0) return;
    runSpin(() => ({
      id: uid(),
      timestamp: Date.now(),
      kind: "build",
      buildMode: pickOne(buildPool),
    }));
  };

  const spinLane = () => {
    if (lanePool.length === 0) return;
    runSpin(() => ({
      id: uid(),
      timestamp: Date.now(),
      kind: "lane",
      lane: pickOne(lanePool),
    }));
  };

  const saveResult = () => {
    if (!currentResult) return;
    setHistory([currentResult, ...history.filter((h) => h.id !== currentResult.id)].slice(0, 10));
    setSavedFlash(true);
  };

  const clearHistory = () => setHistory([]);

  const changeMode = (nextMode: Mode) => {
    setMode(nextMode);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onSpinAgain = () => {
    if (mode === "hero") spinHero();
    else if (mode === "challenge") spinChallenge();
    else if (mode === "build") spinBuild();
    else if (mode === "lane") spinLane();
  };

  return (
    <div className="relative min-h-screen">
      <AnimatePresence>
        {booting && <AppPreloader />}
      </AnimatePresence>

      {/* Header */}
      <motion.header
        initial={false}
        animate={booting ? { opacity: 0, y: -12 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
        className="sticky top-0 z-40 border-b border-white/5 bg-noir-950/60 backdrop-blur-xl"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 lg:px-8">
          <Link href="/" aria-label="Back to Lockspin landing">
            <Logo />
          </Link>
          <ModeTabs current={mode} onChange={changeMode} />
          <div className="hidden lg:flex items-center gap-2 text-[10px] uppercase tracking-[0.32em] text-white/40">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-gold-300 shadow-[0_0_8px_rgba(220,174,58,0.7)]" />
            Live
          </div>
        </div>
      </motion.header>

      <motion.main
        initial={false}
        animate={
          booting
            ? { opacity: 0, y: 18, filter: "blur(10px)" }
            : { opacity: 1, y: 0, filter: "blur(0px)" }
        }
        transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1], delay: 0.08 }}
        className="mx-auto max-w-7xl px-4 pb-16 pt-8 lg:px-8"
      >
        {/* Title block */}
        <section className="mx-auto max-w-3xl text-center">
          <motion.h1
            initial={false}
            animate={booting ? { opacity: 0, y: 12 } : { opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12 }}
            className="font-display text-4xl leading-tight text-white sm:text-5xl"
          >
            Spin your next{" "}
            <span className="bg-gradient-to-br from-gold-300 via-gold-500 to-plum-400 bg-clip-text text-transparent">
              Deadlock
            </span>{" "}
            run.
          </motion.h1>
          <motion.p
            initial={false}
            animate={booting ? { opacity: 0, y: 12 } : { opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mx-auto mt-3 max-w-xl text-sm text-white/55"
          >
            Randomize a queue lineup, lane, build direction, and public build
            number. Built for the chaos of a fresh queue.
          </motion.p>
        </section>

        {/* Mode body */}
        <motion.section
          key={mode}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mt-10 min-h-[22rem]"
        >
          {mode === "challenge" && (
            <FullChallengeMode
              spinning={spinning}
              heroPool={heroPool}
              buildPool={buildPool}
              lanePool={lanePool}
              currentResult={currentResult}
              onSpin={spinChallenge}
              canSpin={canSpinChallenge}
              minSelected={minimumChallengeHeroes}
              selectedCount={heroPool.length}
              queueSize={queueSize}
              customQueueSize={customQueueSize}
              onQueueSizeChange={(next) =>
                setSettings({ ...settings, queueSize: next })
              }
              onCustomQueueSizeChange={(next) =>
                setSettings({
                  ...settings,
                  queueSize: "custom",
                  customQueueSize: clampQueueCount(next),
                })
              }
              onSpinAgain={onSpinAgain}
              onSave={saveResult}
              saved={savedFlash}
            />
          )}
          {mode === "hero" && (
            <HeroOnlyMode
              spinning={spinning}
              heroPool={heroPool}
              currentResult={currentResult}
              onSpin={spinHero}
              canSpin={canSpinHero}
              minSelected={1}
              onSpinAgain={onSpinAgain}
              onSave={saveResult}
              saved={savedFlash}
            />
          )}
          {mode === "build" && (
            <SingleReelMode
              title="Build Mode"
              sub="Just the build direction. Hero is yours."
              spinning={spinning}
              currentResult={
                currentResult?.kind === "build" ? currentResult : null
              }
              options={buildPool}
              final={
                currentResult?.kind === "build"
                  ? currentResult.buildMode ?? null
                  : null
              }
              format={(b) => b.name}
              onSpin={spinBuild}
              onSpinAgain={onSpinAgain}
              onSave={saveResult}
              saved={savedFlash}
              canSpin={buildPool.length > 0}
              Icon={Swords}
            />
          )}
          {mode === "lane" && (
            <SingleReelMode
              title="Lane"
              sub="Pick your lane assignment."
              spinning={spinning}
              currentResult={
                currentResult?.kind === "lane" ? currentResult : null
              }
              options={lanePool}
              final={
                currentResult?.kind === "lane" ? currentResult.lane ?? null : null
              }
              format={(l) => l.name}
              onSpin={spinLane}
              onSpinAgain={onSpinAgain}
              onSave={saveResult}
              saved={savedFlash}
              canSpin={lanePool.length > 0}
              Icon={Crosshair}
            />
          )}
          {mode === "settings" && (
            <SettingsPanel settings={settings} onChange={setSettings} />
          )}
        </motion.section>

        {/* Hero pool grid (visible on hero/challenge modes) */}
        {hydrated && (mode === "challenge" || mode === "hero") && (
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1], delay: 0.18 }}
            className="mt-10"
          >
            <HeroGrid
              selected={selected}
              onChange={setSelected}
              minSelected={minSelected}
              queueSize={queueSize}
              customQueueSize={customQueueSize}
            />
          </motion.section>
        )}

        {/* Recent results */}
        {hydrated && mode !== "settings" && (
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1], delay: 0.26 }}
            className="mt-8"
          >
            <RecentResults history={history} onClear={clearHistory} />
          </motion.section>
        )}
      </motion.main>

      <motion.footer
        initial={false}
        animate={booting ? { opacity: 0 } : { opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.32 }}
        className="border-t border-white/5 py-6 text-center"
      >
        <p className="text-[10px] uppercase tracking-[0.32em] text-white/35">
          Fan project • Not affiliated with Valve
        </p>
      </motion.footer>
    </div>
  );
}

function AppPreloader() {
  return (
    <motion.div
      key="preloader"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02, filter: "blur(12px)" }}
      transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-hidden bg-noir-950"
    >
      <div className="absolute inset-0 bg-hex" />
      <motion.div
        className="absolute h-[420px] w-[420px] rounded-full"
        initial={{ opacity: 0, scale: 0.75 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
        style={{
          background:
            "radial-gradient(circle, rgba(var(--accent),0.24) 0%, rgba(var(--accent-soft),0.12) 42%, transparent 70%)",
        }}
      />

      <div className="relative flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, filter: "blur(12px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 0.75, ease: [0.2, 0.8, 0.2, 1] }}
          className="relative"
        >
          <Logo variant="preloader" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.25 }}
          className="text-center"
        >
          <div className="text-[10px] uppercase tracking-[0.46em] text-gold-300/75">
            calibrating queue wheel
          </div>
        </motion.div>

        <motion.div
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 180, opacity: 1 }}
          transition={{ duration: 0.85, delay: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
          className="mt-6 h-px overflow-hidden rounded-full bg-white/10"
        >
          <motion.div
            className="h-full bg-gradient-to-r from-transparent via-gold-300 to-transparent"
            animate={{ x: ["-100%", "100%"] }}
            transition={{ duration: 1.25, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.div>
      </div>
    </motion.div>
  );
}

/* ────────────────────────────── MODES ────────────────────────────── */

function FullChallengeMode(props: {
  spinning: boolean;
  heroPool: typeof HEROES;
  buildPool: typeof BUILD_MODES;
  lanePool: typeof LANES;
  currentResult: SpinResult | null;
  onSpin: () => void;
  canSpin: boolean;
  minSelected: number;
  selectedCount: number;
  queueSize: QueueSize;
  customQueueSize: number;
  onQueueSizeChange: (next: QueueSize) => void;
  onCustomQueueSizeChange: (next: number) => void;
  onSpinAgain: () => void;
  onSave: () => void;
  saved: boolean;
}) {
  const {
    spinning,
    heroPool,
    buildPool,
    lanePool,
    currentResult,
    onSpin,
    canSpin,
    minSelected,
    selectedCount,
    queueSize,
    customQueueSize,
    onQueueSizeChange,
    onCustomQueueSizeChange,
    onSpinAgain,
    onSave,
    saved,
  } = props;

  // build number candidates
  const buildNumbers = useMemo(
    () => Array.from({ length: 10 }, (_, i) => i + 1),
    []
  );

  const finalHero =
    currentResult?.kind === "challenge" ? currentResult.hero ?? null : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr,1fr]">
      {/* Wheel + controls */}
      <div className="glass-strong relative overflow-hidden rounded-3xl p-6 shadow-panel">
        {/* Featured ribbon */}
        <div className="mb-2 flex items-center gap-2 text-[10px] uppercase tracking-[0.32em] text-gold-300">
          <Sparkles className="h-3 w-3" />
          Main Mode
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-2xl text-white">Full Challenge</h2>
            <p className="text-xs text-white/55">
              Queue heroes, generated priorities, build, lane, and public
              build number — one cinematic spin.
            </p>
          </div>
          <QueueSizeSelect
            value={queueSize}
            customValue={customQueueSize}
            selectedCount={selectedCount}
            onChange={onQueueSizeChange}
            onCustomChange={onCustomQueueSizeChange}
          />
        </div>

        <div className="mt-4 flex items-center justify-center">
          <HeroWheel
            pool={heroPool.length ? heroPool : HEROES}
            spinning={spinning}
            finalHero={finalHero}
            size="lg"
            lockedLabel="Queue anchor"
          />
        </div>

        {/* Reels */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Reel
            label="Build Mode"
            options={buildPool.length ? buildPool : BUILD_MODES}
            spinning={spinning}
            final={
              currentResult?.kind === "challenge"
                ? currentResult.buildMode ?? null
                : null
            }
            delay={300}
            duration={1900}
            format={(b) => b.name}
            accent="from-violet-500 to-fuchsia-700"
          />
          <Reel
            label="Lane"
            options={lanePool.length ? lanePool : LANES}
            spinning={spinning}
            final={
              currentResult?.kind === "challenge"
                ? currentResult.lane ?? null
                : null
            }
            delay={550}
            duration={2050}
            format={(l) => l.name}
            accent="from-amber-500 to-rose-700"
          />
          <Reel
            label="Public Build"
            options={buildNumbers}
            spinning={spinning}
            final={
              currentResult?.kind === "challenge"
                ? currentResult.publicBuildNumber ?? null
                : null
            }
            delay={800}
            duration={2200}
            format={(n) => `#${n}`}
            accent="from-gold-400 to-gold-700"
          />
        </div>

        {/* Spin button + min */}
        <div className="mt-6 flex flex-col items-center gap-2">
          <SpinButton
            onClick={onSpin}
            disabled={!canSpin}
            spinning={spinning}
            label="Spin Full Challenge"
            size="xl"
          />
          {!canSpin && (
            <p className="text-[11px] text-rose-300/80">
              Enable at least {minSelected} heroes to spin.
            </p>
          )}
        </div>
      </div>

      {/* Result */}
      <div>
        <ResultCard
          result={
            currentResult && currentResult.kind === "challenge" && !spinning
              ? currentResult
              : null
          }
          onSpinAgain={onSpinAgain}
          onSave={onSave}
          saved={saved}
          variant="challenge"
        />
      </div>
    </div>
  );
}

const QUEUE_SIZE_OPTIONS: { value: QueueSize; label: string }[] = [
  { value: 5, label: "5" },
  { value: 10, label: "10" },
  { value: 20, label: "20" },
  { value: "all", label: "All" },
  { value: "custom", label: "Custom" },
];

function QueueSizeSelect({
  value,
  customValue,
  selectedCount,
  onChange,
  onCustomChange,
}: {
  value: QueueSize;
  customValue: number;
  selectedCount: number;
  onChange: (next: QueueSize) => void;
  onCustomChange: (next: number) => void;
}) {
  const [draft, setDraft] = useState(String(customValue));

  useEffect(() => {
    setDraft(String(customValue));
  }, [customValue]);

  const updateDraft = (raw: string) => {
    const cleaned = raw.replace(/[^\d]/g, "").slice(0, 2);
    setDraft(cleaned);
    if (cleaned) onCustomChange(Number(cleaned));
  };

  const commitDraft = () => {
    const next = clampQueueCount(draft);
    setDraft(String(next));
    onCustomChange(next);
  };

  return (
    <div className="w-full rounded-2xl border border-white/8 bg-black/20 p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] sm:w-[29rem]">
      <div className="mb-2 flex items-center justify-between gap-3 px-1">
        <span className="text-[10px] uppercase tracking-[0.28em] text-gold-300/80">
          Queue Size
        </span>
        <span className="text-[10px] text-white/45">
          {selectedCount} enabled
        </span>
      </div>
      <div className="flex gap-1 rounded-xl bg-noir-950/65 p-1">
        {QUEUE_SIZE_OPTIONS.map((option) => {
          const active = value === option.value;
          return (
            <motion.button
              key={String(option.value)}
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => onChange(option.value)}
              className={cn(
                "relative h-9 min-w-0 flex-1 rounded-lg px-2 text-xs font-semibold transition-colors",
                option.value === "custom" && "flex-[1.45]",
                active
                  ? "text-gold-50"
                  : "text-white/55 hover:bg-white/[0.05] hover:text-white/90"
              )}
            >
              {active && (
                <motion.span
                  layoutId="queue-size-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-0 -z-10 rounded-lg border border-gold-300/45 bg-gradient-to-br from-gold-400/24 to-plum-600/22 shadow-[0_0_22px_-9px_rgba(220,174,58,0.85)]"
                />
              )}
              {option.label}
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence initial={false}>
        {value === "custom" && (
          <motion.div
            key="custom-queue"
            initial={{ opacity: 0, height: 0, y: -6 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-gold-400/25 bg-gradient-to-br from-gold-400/[0.08] to-plum-600/[0.07] px-2 py-2">
              <div className="min-w-0 pl-1">
                <div className="whitespace-nowrap text-[9px] uppercase tracking-[0.16em] text-gold-200/80">
                  Heroes
                </div>
                <div className="mt-0.5 whitespace-nowrap text-[10px] text-white/40">
                  5-{HEROES.length}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1 rounded-lg border border-white/10 bg-black/25 p-1">
                <StepperButton
                  label="Decrease custom queue size"
                  onClick={() => onCustomChange(customValue - 1)}
                  disabled={customValue <= MIN_QUEUE_SIZE}
                >
                  <Minus className="h-3.5 w-3.5" />
                </StepperButton>
                <input
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={draft}
                  onChange={(event) => updateDraft(event.target.value)}
                  onBlur={commitDraft}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.currentTarget.blur();
                    }
                  }}
                  className="h-8 w-11 rounded-md border border-white/10 bg-black/35 text-center text-sm font-semibold text-white outline-none transition-colors focus:border-gold-300/70"
                  aria-label="Custom queue hero count"
                />
                <StepperButton
                  label="Increase custom queue size"
                  onClick={() => onCustomChange(customValue + 1)}
                  disabled={customValue >= HEROES.length}
                >
                  <Plus className="h-3.5 w-3.5" />
                </StepperButton>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StepperButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/[0.04] text-white/75 transition-colors hover:border-gold-300/35 hover:bg-gold-300/10 hover:text-gold-100 disabled:cursor-not-allowed disabled:opacity-35"
    >
      {children}
    </button>
  );
}

function HeroOnlyMode(props: {
  spinning: boolean;
  heroPool: typeof HEROES;
  currentResult: SpinResult | null;
  onSpin: () => void;
  canSpin: boolean;
  minSelected: number;
  onSpinAgain: () => void;
  onSave: () => void;
  saved: boolean;
}) {
  const { spinning, heroPool, currentResult, onSpin, canSpin, minSelected, onSpinAgain, onSave, saved } = props;
  const finalHero = currentResult?.kind === "hero" ? currentResult.hero ?? null : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr,1fr]">
      <div className="glass-strong relative overflow-hidden rounded-3xl p-6 shadow-panel">
        <div className="mb-2 flex items-center gap-2 text-[10px] uppercase tracking-[0.32em] text-white/55">
          <Disc3 className="h-3 w-3" />
          Hero Wheel
        </div>
        <h2 className="font-display text-2xl text-white">Spin a Hero</h2>
        <p className="text-xs text-white/55">
          Just a hero from your enabled pool.
        </p>

        <div className="mt-4 flex items-center justify-center">
          <HeroWheel
            pool={heroPool.length ? heroPool : HEROES}
            spinning={spinning}
            finalHero={finalHero}
            size="lg"
          />
        </div>

        <div className="mt-6 flex flex-col items-center gap-2">
          <SpinButton
            onClick={onSpin}
            disabled={!canSpin}
            spinning={spinning}
            label="Spin Hero"
            size="lg"
          />
          {!canSpin && (
            <p className="text-[11px] text-rose-300/80">
              Enable at least {minSelected} hero to spin.
            </p>
          )}
        </div>
      </div>

      <ResultCard
        result={currentResult && currentResult.kind === "hero" && !spinning ? currentResult : null}
        onSpinAgain={onSpinAgain}
        onSave={onSave}
        saved={saved}
        variant="hero"
      />
    </div>
  );
}

function SingleReelMode<T>(props: {
  title: string;
  sub: string;
  spinning: boolean;
  currentResult: SpinResult | null;
  options: T[];
  final: T | null;
  format: (v: T) => string;
  onSpin: () => void;
  onSpinAgain: () => void;
  onSave: () => void;
  saved: boolean;
  canSpin: boolean;
  Icon: React.ComponentType<{ className?: string }>;
}) {
  const {
    title, sub, spinning, currentResult, options, final, format,
    onSpin, onSave, saved, canSpin, Icon,
  } = props;

  const hasResult = !!currentResult && !spinning;

  const copyText = () => {
    if (!currentResult) return;
    const text = formatResultText(currentResult);
    if (text) navigator.clipboard.writeText(text);
  };

  return (
    <div className="mx-auto grid max-w-2xl gap-6">
      <div className="glass-strong relative overflow-hidden rounded-3xl p-8 shadow-panel">
        <div className="mb-2 flex items-center gap-2 text-[10px] uppercase tracking-[0.32em] text-white/55">
          <Icon className="h-3 w-3" />
          {title}
        </div>
        <h2 className="font-display text-2xl text-white">{title} Spinner</h2>
        <p className="text-xs text-white/55">{sub}</p>

        <div className="mt-6">
          <Reel
            label={title}
            options={options}
            spinning={spinning}
            final={final}
            format={format}
            duration={1900}
            accent="from-gold-400 to-plum-500"
          />
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <SpinButton
            onClick={onSpin}
            disabled={!canSpin}
            spinning={spinning}
            label={hasResult ? `Spin Again` : `Spin ${title}`}
            size="lg"
          />
          {hasResult && (
            <>
              <SpinButton onClick={copyText} variant="ghost" label="Copy" />
              <SpinButton
                onClick={onSave}
                variant="ghost"
                label={saved ? "Saved" : "Save"}
                disabled={saved}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
