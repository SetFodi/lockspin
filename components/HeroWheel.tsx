"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import type { Hero } from "@/data/types";
import { HeroPortrait } from "./HeroPortrait";

/**
 * Premium "spin stage" — center hero card that crossfades through
 * random heroes during a spin, with a rotating ring around it.
 *
 * Not a roulette wheel. Cinematic reveal feel.
 */
export function HeroWheel({
  pool,
  spinning,
  finalHero,
  onIdle,
  size = "lg",
  lockedLabel = "Locked in",
}: {
  pool: Hero[];
  spinning: boolean;
  finalHero: Hero | null;
  onIdle?: () => void;
  size?: "md" | "lg";
  lockedLabel?: string;
}) {
  const [flashHero, setFlashHero] = useState<Hero | null>(finalHero);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!spinning || pool.length === 0) return;
    let start = performance.now();
    const duration = 2600;
    let interval = 70;

    const tick = () => {
      const elapsed = performance.now() - start;
      const t = Math.min(elapsed / duration, 1);
      // ease-out interval growth: 70ms → ~280ms
      interval = 70 + Math.pow(t, 2.6) * 220;
      const next = pool[Math.floor(Math.random() * pool.length)];
      setFlashHero(next);
      if (elapsed < duration) {
        timerRef.current = window.setTimeout(tick, interval);
      } else {
        if (finalHero) setFlashHero(finalHero);
        onIdle?.();
      }
    };
    tick();

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinning]);

  // Keep flashHero synced when finalHero changes outside of spin
  useEffect(() => {
    if (!spinning && finalHero) setFlashHero(finalHero);
  }, [finalHero, spinning]);

  const shown = flashHero ?? finalHero ?? pool[0];

  const dims =
    size === "lg"
      ? "h-[min(420px,86vw)] w-[min(420px,86vw)]"
      : "h-[min(300px,82vw)] w-[min(300px,82vw)]";

  return (
    <div className={cn("relative mx-auto", dims)}>
      {/* outermost soft glow */}
      <div
        className={cn(
          "absolute inset-0 rounded-full blur-3xl transition-opacity duration-700",
          spinning ? "opacity-100" : "opacity-70"
        )}
        style={{
          background:
            "radial-gradient(circle, rgba(var(--accent),0.35) 0%, transparent 65%)",
        }}
      />

      {/* outer ring with runic tick marks (counter-rotates) */}
      <div className="absolute inset-0">
        <motion.div
          className="h-full w-full"
          animate={{ rotate: spinning ? 360 * 3 : 360 }}
          transition={{
            duration: spinning ? 2.6 : 24,
            ease: spinning ? [0.2, 0.65, 0.3, 1] : "linear",
            repeat: spinning ? 0 : Infinity,
          }}
        >
          <RingMarks />
        </motion.div>
      </div>

      {/* inner ring */}
      <div className="absolute inset-8">
        <motion.div
          className="h-full w-full"
          animate={{ rotate: spinning ? -360 * 4 : -360 }}
          transition={{
            duration: spinning ? 2.6 : 32,
            ease: spinning ? [0.18, 0.7, 0.25, 1] : "linear",
            repeat: spinning ? 0 : Infinity,
          }}
        >
          <RingArcs />
        </motion.div>
      </div>

      {/* top pointer */}
      <div className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2">
        <div className="relative -mt-2">
          <div
            className="h-5 w-5 rotate-45 border border-gold-300/70 bg-gradient-to-br from-gold-300 to-gold-600 shadow-[0_0_18px_rgba(220,174,58,0.55)]"
          />
        </div>
      </div>

      {/* center stage */}
      <div className="absolute inset-0 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {shown && (
            <motion.div
              key={shown.id + (spinning ? "-spin" : "-rest")}
              initial={{ opacity: 0, scale: 0.9, rotateY: -20 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
              exit={{ opacity: 0, scale: 1.05, rotateY: 12 }}
              transition={{ duration: spinning ? 0.08 : 0.45, ease: "easeOut" }}
              className="flex flex-col items-center gap-3"
            >
              <HeroPortrait
                hero={shown}
                size="xl"
                className={cn(
                  finalHero || spinning
                    ? "shadow-gold-glow"
                    : "opacity-60 shadow-panel"
                )}
              />
              <div className="text-center">
                <div className="text-[10px] uppercase tracking-[0.32em] text-white/45">
                  {spinning
                    ? "Spinning…"
                    : finalHero
                    ? lockedLabel
                    : "Ready to spin"}
                </div>
                <div
                  className={cn(
                    "mt-1 font-display text-2xl",
                    finalHero || spinning ? "text-white" : "text-white/55"
                  )}
                >
                  {finalHero || spinning ? shown.name : "—"}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

const round = (n: number) => Math.round(n * 1000) / 1000;

const ARC_DOTS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2;
  return {
    x: round(100 + Math.cos(angle) * 70),
    y: round(100 + Math.sin(angle) * 70),
  };
});

const TICK_LINES = Array.from({ length: 36 }, (_, i) => {
  const angle = (i / 36) * Math.PI * 2;
  const inner = i % 3 === 0 ? 80 : 84;
  return {
    x1: round(100 + Math.cos(angle) * 88),
    y1: round(100 + Math.sin(angle) * 88),
    x2: round(100 + Math.cos(angle) * inner),
    y2: round(100 + Math.sin(angle) * inner),
    accent: i % 9 === 0,
  };
});

function RingMarks() {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full">
      <defs>
        <radialGradient id="ringGrad" cx="50%" cy="50%" r="50%">
          <stop offset="80%" stopColor="rgba(220,174,58,0.0)" />
          <stop offset="100%" stopColor="rgba(220,174,58,0.6)" />
        </radialGradient>
      </defs>
      <circle
        cx="100"
        cy="100"
        r="96"
        fill="none"
        stroke="rgba(255,255,255,0.06)"
        strokeWidth="1"
      />
      <circle
        cx="100"
        cy="100"
        r="92"
        fill="none"
        stroke="url(#ringGrad)"
        strokeWidth="2"
      />
      {TICK_LINES.map((line, i) => (
        <line
          key={i}
          x1={line.x1}
          y1={line.y1}
          x2={line.x2}
          y2={line.y2}
          stroke={line.accent ? "rgba(220,174,58,0.85)" : "rgba(255,255,255,0.25)"}
          strokeWidth={line.accent ? 1.6 : 0.9}
        />
      ))}
    </svg>
  );
}

function RingArcs() {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full">
      <defs>
        <linearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(122,63,230,0.8)" />
          <stop offset="100%" stopColor="rgba(220,174,58,0.65)" />
        </linearGradient>
      </defs>
      <circle
        cx="100"
        cy="100"
        r="78"
        fill="none"
        stroke="rgba(255,255,255,0.04)"
        strokeWidth="1"
      />
      <path
        d="M 100 22 A 78 78 0 0 1 178 100"
        fill="none"
        stroke="url(#arcGrad)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M 100 178 A 78 78 0 0 1 22 100"
        fill="none"
        stroke="url(#arcGrad)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {ARC_DOTS.map((d, i) => (
        <circle
          key={i}
          cx={d.x}
          cy={d.y}
          r="1.2"
          fill="rgba(255,255,255,0.35)"
        />
      ))}
    </svg>
  );
}
