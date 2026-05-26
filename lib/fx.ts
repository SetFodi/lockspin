"use client";

import confetti from "canvas-confetti";

/* ────────────────────────── confetti ────────────────────────── */

export function celebrateLineup() {
  if (typeof window === "undefined") return;
  if (prefersReducedMotion()) return;

  // Two bursts so it feels layered, not a single firework
  const burst = (origin: { x: number; y: number }) =>
    confetti({
      particleCount: 60,
      spread: 70,
      startVelocity: 38,
      origin,
      colors: ["#dcae3a", "#a26bff", "#fff8df", "#c08f29", "#5c27b5"],
      ticks: 200,
      scalar: 0.85,
      disableForReducedMotion: true,
    });

  burst({ x: 0.32, y: 0.4 });
  window.setTimeout(() => burst({ x: 0.68, y: 0.4 }), 110);
}

export function lockSnap() {
  if (typeof window === "undefined") return;
  if (prefersReducedMotion()) return;
  confetti({
    particleCount: 18,
    spread: 50,
    startVelocity: 22,
    origin: { y: 0.5 },
    colors: ["#dcae3a", "#fff8df"],
    ticks: 100,
    scalar: 0.6,
    disableForReducedMotion: true,
  });
}

/* ────────────────────────── audio ────────────────────────── */
/** A single shared AudioContext, lazily created on first use. */
let _ctx: AudioContext | null = null;

function ctx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (_ctx) return _ctx;
  // Safari prefix
  const AC: typeof AudioContext | undefined =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  try {
    _ctx = new AC();
  } catch {
    _ctx = null;
  }
  return _ctx;
}

type ToneOpts = {
  freq: number;
  to?: number;          // optional sweep target
  durationMs: number;
  type?: OscillatorType;
  volume?: number;      // 0..1
  attackMs?: number;
  releaseMs?: number;
};

function tone(opts: ToneOpts) {
  const c = ctx();
  if (!c) return;
  if (c.state === "suspended") c.resume().catch(() => {});

  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = opts.type ?? "sine";
  osc.frequency.setValueAtTime(opts.freq, c.currentTime);
  if (opts.to) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, opts.to),
      c.currentTime + opts.durationMs / 1000
    );
  }

  const peak = opts.volume ?? 0.18;
  const attack = (opts.attackMs ?? 6) / 1000;
  const release = (opts.releaseMs ?? Math.max(40, opts.durationMs * 0.6)) / 1000;
  const stop = c.currentTime + opts.durationMs / 1000;

  gain.gain.setValueAtTime(0.0001, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(peak, c.currentTime + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, stop + release);

  osc.connect(gain).connect(c.destination);
  osc.start();
  osc.stop(stop + release + 0.02);
}

/** A tight tick — used during spin "flashing through" picks. */
export function sfxTick() {
  if (prefersReducedMotion() || isMuted()) return;
  tone({ freq: 920, durationMs: 28, type: "square", volume: 0.04, attackMs: 1, releaseMs: 30 });
}

/** A satisfying lock-in — used when a slot snaps to its final value. */
export function sfxLock() {
  if (prefersReducedMotion() || isMuted()) return;
  tone({ freq: 580, to: 230, durationMs: 130, type: "triangle", volume: 0.16, attackMs: 4, releaseMs: 110 });
  // Layered shimmer
  tone({ freq: 1180, durationMs: 90, type: "sine", volume: 0.07, attackMs: 4, releaseMs: 110 });
}

/** Big reveal — final result lands. */
export function sfxReveal() {
  if (prefersReducedMotion() || isMuted()) return;
  // Two-note chime
  tone({ freq: 660, durationMs: 200, type: "triangle", volume: 0.18, attackMs: 6, releaseMs: 180 });
  setTimeout(
    () => tone({ freq: 990, durationMs: 260, type: "triangle", volume: 0.16, attackMs: 6, releaseMs: 220 }),
    90
  );
}

/* ────────────────────────── prefs ────────────────────────── */

const MUTE_KEY = "lockspin:muted";

export function isMuted(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(MUTE_KEY) === "1";
}

export function setMuted(muted: boolean) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
