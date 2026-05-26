"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Disc3,
  Swords,
  Crosshair,
  Minus,
  Plus,
  AlertTriangle,
} from "lucide-react";

import { Logo } from "@/components/Logo";
import { ModeTabs, type Mode } from "@/components/ModeTabs";
import { HeroWheel } from "@/components/HeroWheel";
import { HeroPortrait } from "@/components/HeroPortrait";
import { HeroGrid } from "@/components/HeroGrid";
import { ResultCard, formatResultText } from "@/components/ResultCard";
import { Reel } from "@/components/Reel";
import { SpinButton } from "@/components/SpinButton";
import { SettingsPanel } from "@/components/SettingsPanel";
import { RecentResults } from "@/components/RecentResults";
import { DailyChallengePanel } from "@/components/DailyChallengePanel";
import { HistoryModal } from "@/components/HistoryModal";
import { PatchesModal } from "@/components/PatchesModal";

import { HEROES } from "@/data/heroes";
import { BUILD_MODES } from "@/data/buildModes";
import { LANES } from "@/data/lanes";
import { type SpinResult } from "@/data/types";

import {
  pickHeroWheelLineup,
  pickQueueLineup,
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
import { decodeParamsToResult } from "@/lib/share";
import { celebrateLineup, sfxReveal } from "@/lib/fx";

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

  // On first mount, if URL has share params, hydrate the result panel.
  // Runs once — the param read happens client-side so SSR is unaffected.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (!params.get("l")) return;
    const shared = decodeParamsToResult(params);
    if (!shared) return;
    setCurrentResult(shared);
    setMode(shared.kind === "challenge" ? "challenge" : "hero");
    // Strip params so a refresh doesn't keep re-hydrating
    window.history.replaceState(null, "", window.location.pathname);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
  /** Hero IDs the user has pinned — preserved across "Spin Again". */
  const [lockedIds, setLockedIds] = useState<Set<string>>(new Set());
  const [historyOpen, setHistoryOpen] = useState(false);
  const [patchesOpen, setPatchesOpen] = useState(false);

  const toggleLock = (heroId: string) => {
    setLockedIds((prev) => {
      const next = new Set(prev);
      if (next.has(heroId)) next.delete(heroId);
      else next.add(heroId);
      return next;
    });
  };
  const clearLocks = () => setLockedIds(new Set());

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

  const HERO_WHEEL_LINEUP_SIZE = 4;
  const canSpinHero = heroPool.length >= HERO_WHEEL_LINEUP_SIZE;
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
      // Fire the reveal effects on the next paint so the result card is mounted
      window.requestAnimationFrame(() => {
        sfxReveal();
        // Only confetti for the big modes — feels overdone for plain build/lane
        if (finalResult.kind === "challenge" || finalResult.kind === "hero") {
          celebrateLineup();
        }
      });
    }, SPIN_DURATION_MS);
  };

  /** Heroes from currentResult.lineup that the user has pinned. */
  const lockedPicks = useMemo(() => {
    if (!currentResult?.lineup) return [];
    return currentResult.lineup.filter((p) => lockedIds.has(p.hero.id));
  }, [currentResult, lockedIds]);

  const spinHero = () => {
    if (!canSpinHero) return;
    runSpin(() => {
      // Only carry locks if the current result was also a hero-mode spin
      const carry =
        currentResult?.kind === "hero" ? lockedPicks : [];
      const lineup = pickHeroWheelLineup(heroPool, {
        altCount: HERO_WHEEL_LINEUP_SIZE - 1,
        avoidId: settings.avoidLast ? lastHeroIdRef.current ?? undefined : undefined,
        locked: carry,
      });
      const mainHero = lineup[0]?.hero;
      return {
        id: uid(),
        timestamp: Date.now(),
        kind: "hero",
        hero: mainHero,
        lineup,
      };
    });
  };

  const spinChallenge = () => {
    if (!canSpinChallenge) return;
    runSpin(() => {
      const carry =
        currentResult?.kind === "challenge" ? lockedPicks : [];
      const lineup = pickQueueLineup(heroPool, {
        count: requestedQueueCount,
        avoidId: settings.avoidLast ? lastHeroIdRef.current ?? undefined : undefined,
        locked: carry,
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
        publicBuildNumber: pickRandomBuildNumber(1, settings.publicBuildMax ?? 10),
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
    // Keep up to 50 saved spins
    setHistory([currentResult, ...history.filter((h) => h.id !== currentResult.id)].slice(0, 50));
    setSavedFlash(true);
  };

  const clearHistory = () => setHistory([]);

  const changeMode = (nextMode: Mode) => {
    setMode(nextMode);
    clearLocks();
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
          <div className="flex items-center gap-3">
            <button
              onClick={() => setPatchesOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[11px] font-medium text-white/80 transition-colors hover:border-gold-300/35 hover:bg-gold-300/10 hover:text-gold-100"
              title="Latest Deadlock patches"
            >
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-300/70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-gold-300" />
              </span>
              <span className="hidden sm:inline">Patch notes</span>
            </button>
            <div className="hidden lg:flex items-center gap-2 text-[10px] uppercase tracking-[0.32em] text-white/40">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-gold-300 shadow-[0_0_8px_rgba(220,174,58,0.7)]" />
              Live
            </div>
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
              lockedIds={lockedIds}
              onToggleLock={toggleLock}
            />
          )}
          {mode === "hero" && (
            <HeroOnlyMode
              spinning={spinning}
              heroPool={heroPool}
              currentResult={currentResult}
              onSpin={spinHero}
              canSpin={canSpinHero}
              minSelected={HERO_WHEEL_LINEUP_SIZE}
              onSpinAgain={onSpinAgain}
              onSave={saveResult}
              saved={savedFlash}
              lineupSize={HERO_WHEEL_LINEUP_SIZE}
              lockedIds={lockedIds}
              onToggleLock={toggleLock}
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
            <SettingsPanel settings={settings} onChangeAction={setSettings} />
          )}
        </motion.section>

        {/* Hero pool grid (visible on hero/challenge modes) */}
        {hydrated && (mode === "challenge" || mode === "hero") && (
          <motion.section
            id="hero-pool-grid"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1], delay: 0.18 }}
            className="mt-10 scroll-mt-24"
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

        {/* Daily Challenge */}
        {hydrated && mode !== "settings" && (
          <div className="mt-8">
            <DailyChallengePanel
              onLoadAction={(daily) => {
                setCurrentResult(daily);
                setMode("challenge");
                clearLocks();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          </div>
        )}

        {/* Recent results */}
        {hydrated && mode !== "settings" && (
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1], delay: 0.26 }}
            className="mt-8"
          >
            <RecentResults
              history={history}
              onClearAction={clearHistory}
              onViewAllAction={() => setHistoryOpen(true)}
            />
          </motion.section>
        )}
      </motion.main>

      <HistoryModal
        open={historyOpen}
        history={history}
        onCloseAction={() => setHistoryOpen(false)}
        onClearAction={() => {
          clearHistory();
          setHistoryOpen(false);
        }}
      />

      <PatchesModal
        open={patchesOpen}
        onCloseAction={() => setPatchesOpen(false)}
      />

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
  lockedIds: Set<string>;
  onToggleLock: (heroId: string) => void;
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
    lockedIds,
    onToggleLock,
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
            <SpinDisabledHint
              haveCount={selectedCount}
              needCount={minSelected}
            />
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
          onSpinAgainAction={onSpinAgain}
          onSaveAction={onSave}
          saved={saved}
          variant="challenge"
          lockedIds={lockedIds}
          onToggleLockAction={onToggleLock}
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
  lineupSize: number;
  lockedIds: Set<string>;
  onToggleLock: (heroId: string) => void;
}) {
  const {
    spinning,
    heroPool,
    currentResult,
    onSpin,
    canSpin,
    minSelected,
    lockedIds,
    onToggleLock,
    onSpinAgain,
    onSave,
    saved,
    lineupSize,
  } = props;
  const isHeroResult = currentResult?.kind === "hero";
  const finalHero = isHeroResult ? currentResult?.hero ?? null : null;
  const lineup = isHeroResult ? currentResult?.lineup ?? [] : [];
  const mainPick = lineup.find((p) => p.queuePriority === "double") ?? lineup[0] ?? null;
  const alternates = lineup.filter((p) => p !== mainPick);
  const altCount = lineupSize - 1;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr,1fr]">
      {/* LEFT: wheel + spin */}
      <div className="glass-strong relative overflow-hidden rounded-3xl p-6 shadow-panel">
        <div className="mb-2 flex items-center gap-2 text-[10px] uppercase tracking-[0.32em] text-white/55">
          <Disc3 className="h-3 w-3" />
          Hero Wheel
        </div>
        <h2 className="font-display text-2xl text-white">Spin a Hero</h2>
        <p className="text-xs text-white/55">
          Locks one <span className="text-gold-200">2x priority</span> main pick
          plus {altCount} backup heroes at{" "}
          <span className="text-amber-200">1x priority</span> for your queue.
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
            <SpinDisabledHint haveCount={heroPool.length} needCount={minSelected} />
          )}
        </div>
      </div>

      {/* RIGHT: alternates panel */}
      <HeroWheelAltsPanel
        spinning={spinning}
        heroPool={heroPool}
        alternates={alternates}
        altCount={altCount}
        hasResult={!!isHeroResult && !spinning && lineup.length > 0}
      />

      {/* FULL-WIDTH: result card spans both columns underneath */}
      <div className="lg:col-span-2">
        <ResultCard
          result={isHeroResult && !spinning ? currentResult : null}
          onSpinAgainAction={onSpinAgain}
          onSaveAction={onSave}
          saved={saved}
          variant="hero"
          lockedIds={lockedIds}
          onToggleLockAction={onToggleLock}
        />
      </div>
    </div>
  );
}

function HeroWheelAltsPanel({
  spinning,
  heroPool,
  alternates,
  altCount,
  hasResult,
}: {
  spinning: boolean;
  heroPool: typeof HEROES;
  alternates: { hero: (typeof HEROES)[number]; queuePriority: "double" | "priority" | "selected" }[];
  altCount: number;
  hasResult: boolean;
}) {
  const slots = Array.from({ length: altCount });
  return (
    <div className="glass-strong relative overflow-hidden rounded-3xl p-6 shadow-panel">
      <div className="mb-2 flex items-center gap-2 text-[10px] uppercase tracking-[0.32em] text-amber-200/85">
        <Sparkles className="h-3 w-3" />
        Queue Alternates · 1x priority
      </div>
      <h2 className="font-display text-2xl text-white">Backup picks</h2>
      <p className="text-xs text-white/55">
        Add these {altCount} heroes to your queue at 1x priority alongside the main 2x pick.
      </p>

      <div className="mt-5 space-y-2.5">
        {slots.map((_, i) => {
          const pick = alternates[i];
          return (
            <AltSlot
              key={i}
              index={i + 2}
              pick={pick}
              spinning={spinning}
              pool={heroPool}
              ready={hasResult}
            />
          );
        })}
      </div>
    </div>
  );
}

function AltSlot({
  index,
  pick,
  spinning,
  pool,
  ready,
}: {
  index: number;
  pick: { hero: (typeof HEROES)[number]; queuePriority: "double" | "priority" | "selected" } | undefined;
  spinning: boolean;
  pool: typeof HEROES;
  ready: boolean;
}) {
  const [flashHeroId, setFlashHeroId] = useState<string | null>(null);

  useEffect(() => {
    if (!spinning || pool.length === 0) {
      setFlashHeroId(null);
      return;
    }
    let cancelled = false;
    let interval = 90 + index * 35; // cascade stagger
    const tick = () => {
      if (cancelled) return;
      const idx = Math.floor(Math.random() * pool.length);
      setFlashHeroId(pool[idx].id);
      interval = Math.min(260, interval * 1.05);
      window.setTimeout(tick, interval);
    };
    tick();
    return () => {
      cancelled = true;
    };
  }, [spinning, pool, index]);

  const heroForRender = ready && pick ? pick.hero : flashHeroId
    ? pool.find((h) => h.id === flashHeroId) ?? null
    : null;

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-2xl border bg-white/[0.03] p-2.5 transition-colors",
        ready
          ? "border-amber-300/35"
          : spinning
          ? "border-white/15"
          : "border-white/10"
      )}
    >
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-[11px] font-bold text-white/65">
        {index}
      </div>
      {heroForRender ? (
        <>
          <HeroPortrait hero={heroForRender} size="sm" />
          <div className="min-w-0 flex-1">
            <div className="line-clamp-1 font-display text-lg leading-tight text-white">
              {heroForRender.name}
            </div>
            <div className="mt-1 inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.24em] text-amber-200/85">
              <span aria-hidden="true">★</span>
              1x Priority
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="h-14 w-14 rounded-2xl border border-dashed border-white/10 bg-white/[0.015]" />
          <div className="min-w-0 flex-1">
            <div className="font-display text-lg leading-tight text-white/40">
              Awaiting spin
            </div>
            <div className="mt-1 text-[10px] uppercase tracking-[0.24em] text-white/35">
              1x Priority slot
            </div>
          </div>
        </>
      )}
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

function SpinDisabledHint({
  haveCount,
  needCount,
}: {
  haveCount: number;
  needCount: number;
}) {
  const missing = Math.max(0, needCount - haveCount);
  const scrollToPool = () => {
    if (typeof document === "undefined") return;
    const grid = document.getElementById("hero-pool-grid");
    grid?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <div className="mt-1 flex items-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/[0.08] px-3 py-2 text-[11px] text-rose-100">
      <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-300" />
      <span>
        Need <strong className="font-semibold">{needCount}</strong> enabled heroes
        — you have <strong className="font-semibold">{haveCount}</strong>{" "}
        {missing > 0 && (
          <span className="text-rose-200/85">({missing} more)</span>
        )}
      </span>
      <button
        onClick={scrollToPool}
        className="ml-1 rounded-md border border-rose-300/40 bg-rose-300/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-rose-50 hover:bg-rose-300/20"
      >
        Open pool
      </button>
    </div>
  );
}
